import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { BellOff } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  fetchPaymentsOverview,
  markPaymentPaid,
  postponePayment,
  rejectPaymentClaim,
  setPaymentDate,
  stopPaymentTracking,
  undoPaymentPaid,
  updatePaymentSettings,
  type PaymentsOverview,
  type PaymentStudent,
  type StudentPayment,
} from '../api/payments';
import { useAppAuth } from '../AppAuthContext';
import { preview as t } from '../preview/adminPreviewTheme';
import {
  ContentCard,
  ContentSub,
  ContentTitle,
  CountBadge,
  EmptyState,
  ErrorText,
  LoadingText,
  PreviewBody,
  PreviewFrame,
  PreviewShell,
  PreviewTopBar,
  TopBarActions,
  TopBarButton,
  TopBarEnd,
  TopBarTitle,
} from '../preview/AdminPreviewUi';
import { daysBetween, formatPaymentDate, formatPrice, istanbulToday } from '../utils/payments';

const UPCOMING_DAYS = 7;

const Head = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Rows = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
`;

const Row = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  padding: 10px 2px;
  border-top: 1px solid ${t.border};

  &:first-child {
    border-top: 0;
  }
`;

const Who = styled.div`
  flex: 1 1 220px;
  min-width: 0;
`;

const Name = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 0.92rem;
  font-weight: 750;
  color: ${t.text};

  svg {
    flex: none;
    color: ${t.muted};
  }
`;

const When = styled.div<{ $tone?: 'warn' | 'bad' }>`
  margin-top: 2px;
  font-size: 0.82rem;
  color: ${({ $tone }) => ($tone === 'bad' ? t.danger : $tone === 'warn' ? t.warn : t.muted)};
`;

const Amount = styled.span`
  min-width: 58px;
  font-size: 0.88rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: ${t.text};
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
`;

const Action = styled.button<{ $main?: boolean }>`
  min-height: 34px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid ${({ $main }) => ($main ? 'transparent' : t.borderStrong)};
  background: ${({ $main }) => ($main ? t.success : 'transparent')};
  color: ${({ $main }) => ($main ? '#04231a' : t.text)};
  font: inherit;
  font-size: 0.82rem;
  font-weight: 750;
  white-space: nowrap;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

const Field = styled.input`
  min-height: 34px;
  box-sizing: border-box;
  padding: 0 10px;
  border-radius: ${t.radiusSm};
  border: 1px solid ${t.borderStrong};
  background: ${t.panel2};
  color: ${t.text};
  color-scheme: dark;
  font: inherit;
  font-size: 0.84rem;
`;

const Editor = styled.div`
  flex: 1 0 100%;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 10px;
  box-sizing: border-box;
  border-radius: ${t.radiusSm};
  background: ${t.panel2};
`;

const SettingsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;

  label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.88rem;
    font-weight: 700;
    color: ${t.text};
  }
`;

type Open = { student: PaymentStudent; payment: StudentPayment };

function relativeDue(days: number): string {
  if (days === 0) return 'bugün';
  if (days === 1) return 'yarın';
  return days > 0 ? `${days} gün kaldı` : `${-days} gün geçti`;
}

function Section({ title, count, hint, children }: {
  title: string;
  count: number;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <ContentCard>
      <Head>
        <ContentTitle>{title}</ContentTitle>
        <CountBadge>{count}</CountBadge>
      </Head>
      {hint ? <ContentSub>{hint}</ContentSub> : null}
      <Rows>{children}</Rows>
    </ContentCard>
  );
}

export function AdminPaymentsPage() {
  const { user, isLoading } = useAppAuth();
  const [data, setData] = useState<PaymentsOverview | null>(null);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [editingId, setEditingId] = useState('');
  const [dateDraft, setDateDraft] = useState('');
  const [startDates, setStartDates] = useState<Record<string, string>>({});
  const [codeDraft, setCodeDraft] = useState('');
  const today = istanbulToday();
  const isAdmin = user?.role === 'admin';

  const load = useCallback(async () => {
    const next = await fetchPaymentsOverview();
    setData(next);
    setCodeDraft(next.settings.legacyCode);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    load().catch(() => setError('Ödemeler yüklenemedi.'));
  }, [isAdmin, load]);

  /** Every action re-reads the list, so the page always shows what is stored. */
  const run = async (id: string, action: () => Promise<unknown>) => {
    if (busyId) return;
    setBusyId(id);
    setError('');
    try {
      await action();
      setEditingId('');
    } catch {
      setError('İşlem kaydedilemedi. Liste yenilendi, tekrar dene.');
    }
    await load().catch(() => setError('Ödemeler yüklenemedi.'));
    setBusyId('');
  };

  const groups = useMemo(() => {
    const claimed: Open[] = [];
    const late: Open[] = [];
    const soon: Open[] = [];
    const later: Open[] = [];
    const paid: Open[] = [];
    const missing: PaymentStudent[] = [];
    if (!data) return { claimed, late, soon, later, paid, missing };

    for (const student of data.students) {
      const mine = data.payments.filter((payment) => payment.studentId === student.id);
      const lastPaid = mine
        .filter((payment) => payment.status === 'paid')
        .sort((a, b) => b.cycleDate.localeCompare(a.cycleDate))[0];
      if (lastPaid) paid.push({ student, payment: lastPaid });
      if (!student.paying) continue;

      const open = mine.find((payment) => payment.status !== 'paid');
      if (!open) {
        missing.push(student);
        continue;
      }
      const days = daysBetween(today, open.dueDate);
      const target =
        open.status === 'claimed' ? claimed : days < 0 ? late : days <= UPCOMING_DAYS ? soon : later;
      target.push({ student, payment: open });
    }

    for (const list of [claimed, late, soon, later]) {
      list.sort((a, b) => a.payment.dueDate.localeCompare(b.payment.dueDate));
    }
    paid.sort((a, b) => (b.payment.paidAt ?? '').localeCompare(a.payment.paidAt ?? ''));
    return { claimed, late, soon, later, paid, missing };
  }, [data, today]);

  if (isLoading) {
    return (
      <PreviewShell>
        <PreviewBody>
          <LoadingText>Yükleniyor...</LoadingText>
        </PreviewBody>
      </PreviewShell>
    );
  }
  if (!user) return <Navigate to="/app" replace />;
  if (!isAdmin) return <Navigate to="/app/student" replace />;

  const priceOf = (student: PaymentStudent) =>
    data ? formatPrice(student.legacy ? data.settings.legacyPrice : data.settings.listPrice) : '';

  const nameOf = (student: PaymentStudent) => (
    <Name>
      {student.name}
      {student.hasDevice ? null : (
        <span title="Telefonunda bildirim kaydı yok, yalnızca ana sayfada görür">
          <BellOff size={14} aria-label="Bildirim kaydı yok" />
        </span>
      )}
    </Name>
  );

  const openRow = ({ student, payment }: Open) => {
    const days = daysBetween(today, payment.dueDate);
    const editing = editingId === payment.id;
    const busy = busyId !== '';
    return (
      <Row key={payment.id}>
        <Who>
          {nameOf(student)}
          <When $tone={days <= -3 ? 'bad' : days <= 0 ? 'warn' : undefined}>
            {formatPaymentDate(payment.dueDate)}, {relativeDue(days)}
            {payment.dueDate !== payment.cycleDate ? ' (ertelendi)' : ''}
          </When>
        </Who>
        <Amount>{priceOf(student)}</Amount>
        <Buttons>
          <Action
            type="button"
            $main
            disabled={busy}
            onClick={() => void run(payment.id, () => markPaymentPaid(payment.id))}
          >
            Ödendi
          </Action>
          {payment.status === 'claimed' ? (
            <Action
              type="button"
              disabled={busy}
              onClick={() => void run(payment.id, () => rejectPaymentClaim(payment.id))}
            >
              Ödeme görünmüyor
            </Action>
          ) : null}
          <Action
            type="button"
            disabled={busy}
            aria-expanded={editing}
            onClick={() => {
              setEditingId(editing ? '' : payment.id);
              setDateDraft(payment.dueDate);
            }}
          >
            Tarih
          </Action>
        </Buttons>
        {editing ? (
          <Editor>
            <Field
              type="date"
              aria-label={`${student.name} yeni tarih`}
              value={dateDraft}
              onChange={(event) => setDateDraft(event.target.value)}
            />
            <Action
              type="button"
              disabled={busy || !dateDraft}
              title="Gelecek ay eski gününe döner"
              onClick={() => void run(payment.id, () => postponePayment(payment.id, dateDraft))}
            >
              Yalnız bu ay ertele
            </Action>
            <Action
              type="button"
              disabled={busy || !dateDraft}
              title="Sonraki aylar da bu güne göre ilerler"
              onClick={() => void run(payment.id, () => setPaymentDate(student.id, dateDraft))}
            >
              Kalıcı gün yap
            </Action>
            <Action
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`${student.name} için ödeme takibi durdurulsun mu?`)) {
                  void run(payment.id, () => stopPaymentTracking(student.id));
                }
              }}
            >
              Takibi durdur
            </Action>
          </Editor>
        ) : null}
      </Row>
    );
  };

  const nothingOpen =
    groups.claimed.length + groups.late.length + groups.soon.length + groups.later.length === 0;

  return (
    <PreviewShell>
      <PreviewTopBar>
        <TopBarTitle>Ödemeler</TopBarTitle>
        <TopBarActions>
          <TopBarButton as={Link} to="/app/admin">
            ← Admin paneline dön
          </TopBarButton>
        </TopBarActions>
        <TopBarEnd />
      </PreviewTopBar>

      <PreviewBody>
        <PreviewFrame>
          {error ? <ErrorText role="alert">{error}</ErrorText> : null}
          {!data && !error ? <LoadingText>Yükleniyor...</LoadingText> : null}

          {data ? (
            <>
              {groups.claimed.length > 0 ? (
                <Section
                  title="Kontrol et"
                  count={groups.claimed.length}
                  hint="Ödedim dediler, hatırlatmaları durdu. Banka hesabından bakıp işaretle."
                >
                  {groups.claimed.map(openRow)}
                </Section>
              ) : null}
              {groups.late.length > 0 ? (
                <Section title="Gecikmiş" count={groups.late.length}>
                  {groups.late.map(openRow)}
                </Section>
              ) : null}
              {groups.soon.length > 0 ? (
                <Section title="Yaklaşan (7 gün)" count={groups.soon.length}>
                  {groups.soon.map(openRow)}
                </Section>
              ) : null}
              {nothingOpen ? (
                <EmptyState>Takip edilen ödeme yok. Aşağıdan ödeme günlerini girerek başla.</EmptyState>
              ) : null}

              {groups.missing.length > 0 ? (
                <Section
                  title="Tarihi girilmemiş"
                  count={groups.missing.length}
                  hint="Sıradaki ödeme gününü gir. Sonraki aylar aynı güne göre otomatik ilerler."
                >
                  {groups.missing.map((student) => (
                    <Row key={student.id}>
                      <Who>{nameOf(student)}</Who>
                      <Amount>{priceOf(student)}</Amount>
                      <Buttons>
                        <Field
                          type="date"
                          aria-label={`${student.name} ödeme günü`}
                          value={startDates[student.id] ?? ''}
                          onChange={(event) =>
                            setStartDates((current) => ({ ...current, [student.id]: event.target.value }))
                          }
                        />
                        <Action
                          type="button"
                          disabled={busyId !== '' || !startDates[student.id]}
                          onClick={() =>
                            void run(student.id, () => setPaymentDate(student.id, startDates[student.id]))
                          }
                        >
                          Kaydet
                        </Action>
                      </Buttons>
                    </Row>
                  ))}
                </Section>
              ) : null}

              {groups.later.length > 0 ? (
                <Section title="Sonraki ödemeler" count={groups.later.length}>
                  {groups.later.map(openRow)}
                </Section>
              ) : null}

              {groups.paid.length > 0 ? (
                <Section title="Son ödenenler" count={groups.paid.length} hint="Son 35 gün.">
                  {groups.paid.map(({ student, payment }) => (
                    <Row key={payment.id}>
                      <Who>
                        {nameOf(student)}
                        <When>
                          {formatPaymentDate(payment.cycleDate)} dönemi,{' '}
                          {payment.paidAt ? formatPaymentDate(payment.paidAt.slice(0, 10)) : ''} işaretlendi
                        </When>
                      </Who>
                      <Amount>{payment.amount ? formatPrice(payment.amount) : ''}</Amount>
                      <Buttons>
                        <Action
                          type="button"
                          disabled={busyId !== ''}
                          onClick={() => void run(payment.id, () => undoPaymentPaid(payment.id))}
                        >
                          Geri al
                        </Action>
                      </Buttons>
                    </Row>
                  ))}
                </Section>
              ) : null}

              <ContentCard>
                <ContentTitle>Ayarlar</ContentTitle>
                <SettingsRow>
                  <label>
                    <input
                      type="checkbox"
                      checked={data.settings.remindersEnabled}
                      disabled={busyId !== ''}
                      onChange={(event) => {
                        const remindersEnabled = event.target.checked;
                        void run('settings', () =>
                          updatePaymentSettings(data.settings.organizationId, { remindersEnabled }),
                        );
                      }}
                    />
                    Otomatik telefon bildirimleri {data.settings.remindersEnabled ? 'açık' : 'kapalı'}
                  </label>
                  <Buttons>
                    <label>
                      Eski öğrenci indirim kodu
                      <Field
                        value={codeDraft}
                        size={10}
                        onChange={(event) => setCodeDraft(event.target.value)}
                      />
                    </label>
                    <Action
                      type="button"
                      disabled={busyId !== '' || codeDraft.trim() === data.settings.legacyCode}
                      onClick={() =>
                        void run('settings', () =>
                          updatePaymentSettings(data.settings.organizationId, { legacyCode: codeDraft }),
                        )
                      }
                    >
                      Kaydet
                    </Action>
                  </Buttons>
                </SettingsRow>
                <ContentSub>
                  Bildirimler her gün 12:00'de gider: 3 gün önce, ödeme günü, 3 ve 7 gün geçince. Ödedim
                  diyen öğrenciye gitmez.
                </ContentSub>
              </ContentCard>
            </>
          ) : null}
        </PreviewFrame>
      </PreviewBody>
    </PreviewShell>
  );
}
