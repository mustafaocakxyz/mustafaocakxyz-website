-- =============================================================================
-- Ödemeler: monthly payment tracking, "Ödedim" claims and push reminders
-- Run after 041_coach_form_nur_okumus.sql. Additive only: no existing table changes.
--
-- * Students never read these tables directly; they go through my_payment().
-- * Reminders stay OFF until payment_settings.reminders_enabled is switched on
--   from the admin Ödemeler page.
-- * The legacy discount code is entered on that page, not committed here.
-- =============================================================================

create table if not exists public.payment_settings (
  organization_id uuid primary key references public.organizations (id) on delete cascade,
  list_price integer not null default 6900 check (list_price > 0),
  legacy_price integer not null default 5900 check (legacy_price > 0),
  legacy_code text not null default '',
  reminders_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.payment_settings (organization_id)
select id from public.organizations
on conflict (organization_id) do nothing;

create table if not exists public.student_payments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  -- Day of month the student renews on; kept so 31 → 28 Feb → 31 Mar works.
  billing_day smallint not null check (billing_day between 1 and 31),
  -- Scheduled renewal date. The next month is always counted from this one.
  cycle_date date not null,
  -- What the student sees. Differs from cycle_date only after "Ertele".
  due_date date not null,
  status text not null default 'pending' check (status in ('pending', 'claimed', 'paid')),
  claimed_at timestamptz,
  paid_at timestamptz,
  amount integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint student_payments_cycle_unique unique (student_id, cycle_date),
  constraint student_payments_paid_at_check check ((status = 'paid') = (paid_at is not null))
);

create unique index if not exists student_payments_one_open_idx
  on public.student_payments (student_id) where status <> 'paid';
create index if not exists student_payments_org_due_idx
  on public.student_payments (organization_id, due_date);

create table if not exists public.payment_reminder_log (
  payment_id uuid not null references public.student_payments (id) on delete cascade,
  due_date date not null,
  stage text not null check (stage in ('before', 'due', 'late3', 'late7')),
  device_count integer not null default 0,
  sent_at timestamptz not null default now(),
  primary key (payment_id, due_date, stage)
);

drop trigger if exists payment_settings_set_updated_at on public.payment_settings;
create trigger payment_settings_set_updated_at
before update on public.payment_settings
for each row execute function public.set_updated_at();

drop trigger if exists student_payments_set_updated_at on public.student_payments;
create trigger student_payments_set_updated_at
before update on public.student_payments
for each row execute function public.set_updated_at();

drop trigger if exists student_payments_set_organization on public.student_payments;
create trigger student_payments_set_organization
before insert or update of student_id on public.student_payments
for each row execute function public.set_row_organization_from_student();

-- ---------------------------------------------------------------------------
-- Access: admins read their own organization. All writes go through functions,
-- except the settings row.
-- ---------------------------------------------------------------------------

alter table public.payment_settings enable row level security;
alter table public.student_payments enable row level security;
alter table public.payment_reminder_log enable row level security;

revoke all on public.payment_settings from anon, authenticated;
revoke all on public.student_payments from anon, authenticated;
revoke all on public.payment_reminder_log from anon, authenticated;

grant select on public.payment_settings to authenticated;
grant update (list_price, legacy_price, legacy_code, reminders_enabled)
  on public.payment_settings to authenticated;
grant select on public.student_payments to authenticated;

drop policy if exists "admins read payment settings" on public.payment_settings;
create policy "admins read payment settings"
on public.payment_settings for select to authenticated
using (public.auth_is_admin() and organization_id = public.auth_organization_id());

drop policy if exists "admins update payment settings" on public.payment_settings;
create policy "admins update payment settings"
on public.payment_settings for update to authenticated
using (public.auth_is_admin() and organization_id = public.auth_organization_id())
with check (public.auth_is_admin() and organization_id = public.auth_organization_id());

drop policy if exists "admins read student payments" on public.student_payments;
create policy "admins read student payments"
on public.student_payments for select to authenticated
using (public.auth_is_admin() and organization_id = public.auth_organization_id());

-- ---------------------------------------------------------------------------
-- Helpers (not callable from the apps)
-- ---------------------------------------------------------------------------

create or replace function public.payment_next_cycle_date(p_from date, p_day integer)
returns date
language sql
immutable
set search_path = public
as $$
  select (first_day + (least(
    p_day,
    extract(day from first_day + interval '1 month' - interval '1 day')::int
  ) - 1))::date
  from (select (date_trunc('month', p_from::timestamp) + interval '1 month')::date as first_day) m;
$$;

create or replace function public.payment_send_push(p_student_id uuid, p_body text)
returns integer
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_payload jsonb;
begin
  -- channelId stays 'chat': installed Android builds only know that channel and
  -- would silently drop a notification sent to a new one.
  select jsonb_agg(jsonb_build_object(
    'to', pt.token,
    'title', 'X Akademi',
    'body', p_body,
    'sound', 'default',
    'channelId', 'chat',
    'priority', 'high',
    'data', jsonb_build_object('type', 'payment')
  ))
  into v_payload
  from public.push_tokens pt
  where pt.user_id = p_student_id
    and pt.token like 'ExponentPushToken%';

  if v_payload is null then
    return 0;
  end if;

  perform net.http_post(
    url := 'https://exp.host/--/api/v2/push/send',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Accept', 'application/json'),
    body := v_payload
  );

  return jsonb_array_length(v_payload);
end;
$$;

create or replace function public.payment_admin_guard(p_student_id uuid)
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.auth_is_admin() or not exists (
    select 1 from public.profiles p
    where p.id = p_student_id
      and p.role = 'student'
      and p.organization_id = public.auth_organization_id()
  ) then
    raise exception 'Unauthorized';
  end if;
end;
$$;

revoke all on function public.payment_next_cycle_date(date, integer) from public, anon, authenticated;
revoke all on function public.payment_send_push(uuid, text) from public, anon, authenticated;
revoke all on function public.payment_admin_guard(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin actions
-- ---------------------------------------------------------------------------

/** Set or permanently change a student's renewal date. */
create or replace function public.admin_set_payment_date(p_student_id uuid, p_date date)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.payment_admin_guard(p_student_id);
  if p_date is null then
    raise exception 'Date required';
  end if;

  if exists (
    select 1 from public.student_payments
    where student_id = p_student_id and status = 'paid' and cycle_date >= p_date
  ) then
    raise exception 'Date is not after the last paid month';
  end if;

  update public.student_payments
  set cycle_date = p_date,
      due_date = p_date,
      billing_day = extract(day from p_date)::int
  where student_id = p_student_id and status <> 'paid';

  if not found then
    insert into public.student_payments (student_id, billing_day, cycle_date, due_date)
    values (p_student_id, extract(day from p_date)::int, p_date, p_date);
  end if;
end;
$$;

/** Extra time for this month only. The next month keeps its usual day. */
create or replace function public.admin_postpone_payment(p_payment_id uuid, p_due_date date)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.student_payments;
begin
  select * into v_row from public.student_payments where id = p_payment_id for update;
  perform public.payment_admin_guard(v_row.student_id);
  if v_row.status = 'paid' then
    raise exception 'Already paid';
  end if;
  if p_due_date is null then
    raise exception 'Date required';
  end if;

  update public.student_payments set due_date = p_due_date where id = p_payment_id;
end;
$$;

/** Record the payment and open the next month. */
create or replace function public.admin_mark_payment_paid(p_payment_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.student_payments;
  v_next date;
  v_amount integer;
begin
  select * into v_row from public.student_payments where id = p_payment_id for update;
  perform public.payment_admin_guard(v_row.student_id);
  if v_row.status = 'paid' then
    return;
  end if;

  select case when p.earnings_contribution = 5000 then s.legacy_price else s.list_price end
  into v_amount
  from public.profiles p
  join public.payment_settings s on s.organization_id = p.organization_id
  where p.id = v_row.student_id;

  update public.student_payments
  set status = 'paid', paid_at = now(), amount = v_amount
  where id = p_payment_id;

  v_next := public.payment_next_cycle_date(v_row.cycle_date, v_row.billing_day);
  insert into public.student_payments (student_id, billing_day, cycle_date, due_date)
  values (v_row.student_id, v_row.billing_day, v_next, v_next);
end;
$$;

/** Undo a wrong "Ödendi" click: only for the student's latest paid month. */
create or replace function public.admin_undo_payment_paid(p_payment_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.student_payments;
begin
  select * into v_row from public.student_payments where id = p_payment_id for update;
  perform public.payment_admin_guard(v_row.student_id);
  if v_row.status <> 'paid' then
    return;
  end if;
  if exists (
    select 1 from public.student_payments
    where student_id = v_row.student_id and status = 'paid' and cycle_date > v_row.cycle_date
  ) then
    raise exception 'Only the latest payment can be undone';
  end if;

  delete from public.student_payments
  where student_id = v_row.student_id and status <> 'paid';

  update public.student_payments
  set status = case when claimed_at is null then 'pending' else 'claimed' end,
      paid_at = null,
      amount = null
  where id = p_payment_id;
end;
$$;

/** "Ödeme görünmüyor": the claim goes back to pending and the student is told. */
create or replace function public.admin_reject_payment_claim(p_payment_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.student_payments;
begin
  select * into v_row from public.student_payments where id = p_payment_id for update;
  perform public.payment_admin_guard(v_row.student_id);
  if v_row.status <> 'claimed' then
    return;
  end if;

  update public.student_payments
  set status = 'pending', claimed_at = null
  where id = p_payment_id;

  if exists (
    select 1 from public.payment_settings
    where organization_id = v_row.organization_id and reminders_enabled
  ) then
    perform public.payment_send_push(
      v_row.student_id,
      'Ödemeni henüz göremedik. Müsait olduğunda kontrol edebilir misin?'
    );
  end if;
end;
$$;

/** Stop tracking a student. Paid history stays. */
create or replace function public.admin_stop_payment_tracking(p_student_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.payment_admin_guard(p_student_id);
  delete from public.student_payments
  where student_id = p_student_id and status <> 'paid';
end;
$$;

-- ---------------------------------------------------------------------------
-- Student side
-- ---------------------------------------------------------------------------

/** The signed-in student's open payment, only from 3 days before it is due. */
create or replace function public.my_payment()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'id', sp.id,
    'dueDate', sp.due_date,
    'daysUntil', sp.due_date - (timezone('Europe/Istanbul', now()))::date,
    'status', sp.status,
    'listPrice', s.list_price,
    'payAmount', case when p.earnings_contribution = 5000 then s.legacy_price else s.list_price end,
    'discountCode', case when p.earnings_contribution = 5000 then nullif(s.legacy_code, '') end
  )
  from public.student_payments sp
  join public.profiles p on p.id = sp.student_id
  join public.payment_settings s on s.organization_id = sp.organization_id
  where sp.student_id = auth.uid()
    and sp.status <> 'paid'
    and p.is_active
    and p.earnings_contribution > 0
    and (
      sp.status = 'claimed'
      or sp.due_date <= (timezone('Europe/Istanbul', now()))::date + 3
    );
$$;

/** "Ödedim": pauses reminders and flags the payment for the admin. */
create or replace function public.claim_my_payment(p_payment_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.student_payments
  set status = 'claimed', claimed_at = now()
  where id = p_payment_id
    and student_id = auth.uid()
    and status = 'pending';

  return public.my_payment();
end;
$$;

-- ---------------------------------------------------------------------------
-- Daily reminders: 3 days before, due day, 3 and 7 days late. Then silence.
-- ---------------------------------------------------------------------------

create or replace function public.run_payment_reminders()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (timezone('Europe/Istanbul', now()))::date;
  v_row record;
  v_stage text;
  v_body text;
  v_sent integer := 0;
begin
  for v_row in
    select sp.id, sp.student_id, sp.due_date, v_today - sp.due_date as late
    from public.student_payments sp
    join public.profiles p on p.id = sp.student_id
    join public.payment_settings s on s.organization_id = sp.organization_id
    where sp.status = 'pending'
      and s.reminders_enabled
      and p.is_active
      and p.earnings_contribution > 0
      and v_today - sp.due_date between -3 and 8
  loop
    -- A one-day grace on the late stages covers a missed run.
    v_stage := case
      when v_row.late between -3 and -1 then 'before'
      when v_row.late = 0 then 'due'
      when v_row.late between 3 and 4 then 'late3'
      when v_row.late between 7 and 8 then 'late7'
    end;
    continue when v_stage is null;

    insert into public.payment_reminder_log (payment_id, due_date, stage)
    values (v_row.id, v_row.due_date, v_stage)
    on conflict do nothing;
    continue when not found;

    v_body := case v_stage
      when 'before' then format(
        'Koçluğun %s %s yenileniyor. Ödemeni o güne kadar yapabilirsin.',
        extract(day from v_row.due_date)::int,
        (array['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'])
          [extract(month from v_row.due_date)::int]
          || ' ' ||
        (array['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'])
          [extract(isodow from v_row.due_date)::int]
      )
      when 'due' then 'Bugün yenileme günün. Ödemeni müsait olduğunda yapabilirsin.'
      when 'late3' then 'Ödemen henüz görünmüyor. Yaptıysan uygulamada Ödedim''e basman yeterli.'
      else 'Aylık ödemen hâlâ bekliyor. Bir durum varsa sohbetten yazabilirsin.'
    end;

    update public.payment_reminder_log
    set device_count = public.payment_send_push(v_row.student_id, v_body)
    where payment_id = v_row.id and due_date = v_row.due_date and stage = v_stage;

    v_sent := v_sent + 1;
  end loop;

  return v_sent;
end;
$$;

-- ---------------------------------------------------------------------------
-- Grants (Supabase grants execute to anon/authenticated by default)
-- ---------------------------------------------------------------------------

revoke all on function public.run_payment_reminders() from public, anon, authenticated;

revoke all on function public.admin_set_payment_date(uuid, date) from public, anon;
revoke all on function public.admin_postpone_payment(uuid, date) from public, anon;
revoke all on function public.admin_mark_payment_paid(uuid) from public, anon;
revoke all on function public.admin_undo_payment_paid(uuid) from public, anon;
revoke all on function public.admin_reject_payment_claim(uuid) from public, anon;
revoke all on function public.admin_stop_payment_tracking(uuid) from public, anon;
revoke all on function public.my_payment() from public, anon;
revoke all on function public.claim_my_payment(uuid) from public, anon;

grant execute on function public.admin_set_payment_date(uuid, date) to authenticated;
grant execute on function public.admin_postpone_payment(uuid, date) to authenticated;
grant execute on function public.admin_mark_payment_paid(uuid) to authenticated;
grant execute on function public.admin_undo_payment_paid(uuid) to authenticated;
grant execute on function public.admin_reject_payment_claim(uuid) to authenticated;
grant execute on function public.admin_stop_payment_tracking(uuid) to authenticated;
grant execute on function public.my_payment() to authenticated;
grant execute on function public.claim_my_payment(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Schedule: every day 12:00 Europe/Istanbul (09:00 UTC, no DST in Türkiye)
-- ---------------------------------------------------------------------------

create extension if not exists pg_cron;

select cron.schedule(
  'payment-reminders',
  '0 9 * * *',
  $$select public.run_payment_reminders()$$
);
