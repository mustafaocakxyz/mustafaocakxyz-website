-- =============================================================================
-- Flexible student forms (Koray Kalfa first). Isolated from the student app.
--
-- Schema coach_forms is private. Do not add it to Supabase "Exposed schemas".
-- Public access is only through coach_form_public_* functions.
-- Admin access is only through coach_form_admin_* functions.
--
-- Form questions live in forms.definition jsonb. Changing questions does not
-- require a table rewrite. Each submission stores definition_snapshot.
-- =============================================================================

create schema if not exists coach_forms;

revoke all on schema coach_forms from public, anon, authenticated;

create table if not exists coach_forms.forms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  definition jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint coach_forms_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint coach_forms_slug_len check (char_length(slug) between 2 and 80),
  constraint coach_forms_title_len check (char_length(title) between 1 and 160),
  constraint coach_forms_definition_object check (jsonb_typeof(definition) = 'object')
);

create table if not exists coach_forms.submissions (
  id uuid primary key default gen_random_uuid(),
  form_id uuid not null references coach_forms.forms (id),
  respondent_name text not null default '',
  answers jsonb not null default '{}'::jsonb,
  definition_snapshot jsonb not null,
  submitted_at timestamptz not null default now(),
  constraint coach_forms_submissions_name_len check (char_length(respondent_name) <= 80),
  constraint coach_forms_submissions_answers_object check (jsonb_typeof(answers) = 'object'),
  constraint coach_forms_submissions_definition_object check (jsonb_typeof(definition_snapshot) = 'object')
);

create index if not exists coach_forms_submissions_form_submitted_idx
  on coach_forms.submissions (form_id, submitted_at desc);

revoke all on coach_forms.forms from public, anon, authenticated;
revoke all on coach_forms.submissions from public, anon, authenticated;

alter table coach_forms.forms enable row level security;
alter table coach_forms.submissions enable row level security;

comment on table coach_forms.forms is
  'Student form definitions. Questions live in definition jsonb. No policies: only coach_form_* functions may touch this table.';

comment on table coach_forms.submissions is
  'Student form answers. definition_snapshot freezes the questions at submit time.';

insert into coach_forms.forms (slug, title, subtitle, definition)
values (
  'koray-kalfa',
  'Koray Kalfa',
  'Dönem değerlendirmesi',
  $def${
    "collectName": false,
    "defaultRespondentName": "Koray Kalfa",
    "submitLabel": "Gönder",
    "steps": [
      {
        "id": "onceki-donem",
        "title": "Önceki döneme dair sorularım",
        "description": "Kısa ya da uzun, aklına gelen her şeyi yazabilirsin.",
        "questions": [
          {
            "id": "prev_ayt_geo",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "AYT Geometri nasıldı? Yerleşmeyen veya çok yanlış çıkardığımız konular var mı, yoksa genel olarak iyi miydi?"
          },
          {
            "id": "prev_twins_sb",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "AYT Matematik Twins SB ilerletme rutini verimli mi? Ne sıklıkta yanlışlarımız çıkıyor? Kaçıncı sayfadayız?"
          },
          {
            "id": "prev_tyt_mat_deneme",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "Kaç tane TYT Matematik denemesi çözdük ve net(ler)imiz kaç geldi?"
          },
          {
            "id": "prev_serbest",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "Serbest konu + soru çalışmaları verimli oluyor mu?"
          },
          {
            "id": "prev_paragraf",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "Paragraf rutinimiz verimli mi? Sürekliliği koruyabiliyor muyuz? Doğru oranımız nasıl, kaç soruda kaç doğru yapıyoruz?"
          }
        ]
      },
      {
        "id": "yeni-donem",
        "title": "Yeni döneme dair sorularım",
        "description": "Tercihin yoksa boş bırakma; “bilmiyorum” veya “sen seç” yazman yeterli.",
        "questions": [
          {
            "id": "next_ayt_fen",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "AYT Fen derslerinden bir tanesini çalışmaya başlayacağız. Ana programımızda AYT Fizik olarak konuşmuştuk, böyle kalsın mı yoksa Kimya veya Biyoloji ile mi başlamak istersin?"
          },
          {
            "id": "next_youtube_vs_kurs",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "Çalışacağımız fen dersinin konularını YouTube’dan mı çalışmak istersin, yoksa X Akademi kursundan mı? X Akademi kursundan çalışacağın senaryoda YouTube ve Yapay Zeka’dan destek alabileceksin.",
            "hint": "Not: Biyoloji için bu soru geçersiz çünkü kurs yok :)"
          },
          {
            "id": "next_hoca",
            "type": "textarea",
            "required": false,
            "rows": 8,
            "label": "Eğer YouTube seçeneğini seçtiysen hoca tercihin nedir? Hoca tercihin yoksa ben de önerebilirim.",
            "hint": "Kursu seçtiysen burayı boş bırakabilirsin."
          },
          {
            "id": "next_soru_bankasi",
            "type": "textarea",
            "required": true,
            "rows": 8,
            "label": "Çalışacağımız fen dersi için çözmek istediğin soru bankaları var mı?",
            "hint": "Tercihin varsa bunları önceleyeceğim, yoksa ben belirleyeceğim."
          }
        ]
      }
    ]
  }$def$::jsonb
)
on conflict (slug) do update
set
  title = excluded.title,
  subtitle = excluded.subtitle,
  definition = excluded.definition,
  is_active = true,
  updated_at = now();

create or replace function public.coach_form_public_get(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = coach_forms
as $$
declare
  v_slug text := left(trim(coalesce(p_slug, '')), 80);
  v_row coach_forms.forms%rowtype;
begin
  if v_slug = '' or v_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    return jsonb_build_object('ok', false, 'error', 'Form bulunamadı.');
  end if;

  select * into v_row
  from coach_forms.forms
  where slug = v_slug
    and is_active;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Form bulunamadı.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'slug', v_row.slug,
    'title', v_row.title,
    'subtitle', v_row.subtitle,
    'definition', v_row.definition
  );
end;
$$;

create or replace function public.coach_form_public_submit(
  p_slug text,
  p_respondent_name text,
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = coach_forms
as $$
declare
  v_slug text := left(trim(coalesce(p_slug, '')), 80);
  v_name text := left(trim(coalesce(p_respondent_name, '')), 80);
  v_form coach_forms.forms%rowtype;
  v_question jsonb;
  v_id text;
  v_val jsonb;
  v_clean jsonb := '{}'::jsonb;
  v_collect boolean;
  v_default_name text;
  v_row coach_forms.submissions%rowtype;
begin
  if v_slug = '' or v_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    return jsonb_build_object('ok', false, 'error', 'Form bulunamadı.');
  end if;

  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'Geçersiz yanıt.');
  end if;

  if octet_length(p_answers::text) > 400000 then
    return jsonb_build_object('ok', false, 'error', 'Yanıtlar çok uzun.');
  end if;

  select * into v_form
  from coach_forms.forms
  where slug = v_slug
    and is_active;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Form bulunamadı.');
  end if;

  v_collect := coalesce((v_form.definition ->> 'collectName')::boolean, false);
  v_default_name := left(trim(coalesce(v_form.definition ->> 'defaultRespondentName', '')), 80);

  if v_collect and v_name = '' then
    return jsonb_build_object('ok', false, 'error', 'Ad gerekli.');
  end if;

  if v_name = '' then
    v_name := v_default_name;
  end if;

  for v_question in
    select question_def
    from jsonb_array_elements(coalesce(v_form.definition -> 'steps', '[]'::jsonb)) as step(step_def),
         jsonb_array_elements(coalesce(step_def -> 'questions', '[]'::jsonb)) as question(question_def)
  loop
    v_id := left(trim(coalesce(v_question ->> 'id', '')), 80);
    if v_id = '' then
      continue;
    end if;

    v_val := p_answers -> v_id;
    if v_val is not null and v_val <> 'null'::jsonb and jsonb_typeof(v_val) <> 'string' then
      return jsonb_build_object('ok', false, 'error', 'Geçersiz yanıt.');
    end if;

    if coalesce((v_question ->> 'required')::boolean, false)
       and length(trim(coalesce(p_answers ->> v_id, ''))) = 0 then
      return jsonb_build_object('ok', false, 'error', 'Zorunlu sorular boş.');
    end if;

    v_clean := v_clean || jsonb_build_object(v_id, left(coalesce(p_answers ->> v_id, ''), 20000));
  end loop;

  insert into coach_forms.submissions (
    form_id,
    respondent_name,
    answers,
    definition_snapshot
  )
  values (
    v_form.id,
    v_name,
    v_clean,
    v_form.definition
  )
  returning * into v_row;

  return jsonb_build_object('ok', true, 'submittedAt', v_row.submitted_at);
end;
$$;

create or replace function public.coach_form_admin_list()
returns jsonb
language plpgsql
security definer
set search_path = coach_forms, public
as $$
begin
  if not public.auth_is_admin() then
    return jsonb_build_object('ok', false, 'error', 'Yetkisiz.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'submissions', coalesce((
      select jsonb_agg(row_to_json(x) order by x."submittedAt" desc)
      from (
        select
          s.id,
          f.slug as "formSlug",
          f.title as "formTitle",
          s.respondent_name as "respondentName",
          s.submitted_at as "submittedAt"
        from coach_forms.submissions s
        join coach_forms.forms f on f.id = s.form_id
      ) x
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.coach_form_admin_get(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = coach_forms, public
as $$
declare
  v_row coach_forms.submissions%rowtype;
  v_form coach_forms.forms%rowtype;
begin
  if not public.auth_is_admin() then
    return jsonb_build_object('ok', false, 'error', 'Yetkisiz.');
  end if;

  select * into v_row
  from coach_forms.submissions
  where id = p_id;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Kayıt bulunamadı.');
  end if;

  select * into v_form
  from coach_forms.forms
  where id = v_row.form_id;

  return jsonb_build_object(
    'ok', true,
    'id', v_row.id,
    'formSlug', v_form.slug,
    'formTitle', v_form.title,
    'respondentName', v_row.respondent_name,
    'answers', v_row.answers,
    'definition', v_row.definition_snapshot,
    'submittedAt', v_row.submitted_at
  );
end;
$$;

revoke all on function public.coach_form_public_get(text) from public, anon, authenticated;
revoke all on function public.coach_form_public_submit(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.coach_form_admin_list() from public, anon, authenticated;
revoke all on function public.coach_form_admin_get(uuid) from public, anon, authenticated;

grant execute on function public.coach_form_public_get(text) to anon, authenticated;
grant execute on function public.coach_form_public_submit(text, text, jsonb) to anon, authenticated;
grant execute on function public.coach_form_admin_list() to authenticated;
grant execute on function public.coach_form_admin_get(uuid) to authenticated;
