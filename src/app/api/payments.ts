import { supabase } from '../../lib/supabase';

export type PaymentStatus = 'pending' | 'claimed' | 'paid';

/** What a student may know about their own open payment. */
export type MyPayment = {
  id: string;
  dueDate: string;
  daysUntil: number;
  status: PaymentStatus;
  listPrice: number;
  payAmount: number;
  discountCode: string | null;
};

export type StudentPayment = {
  id: string;
  studentId: string;
  cycleDate: string;
  dueDate: string;
  status: PaymentStatus;
  claimedAt: string | null;
  paidAt: string | null;
  amount: number | null;
};

export type PaymentSettings = {
  organizationId: string;
  listPrice: number;
  legacyPrice: number;
  legacyCode: string;
  remindersEnabled: boolean;
};

export type PaymentStudent = {
  id: string;
  name: string;
  /** false: Kapalı in settings, so nothing is asked or sent. */
  paying: boolean;
  legacy: boolean;
  hasDevice: boolean;
};

export type PaymentsOverview = {
  students: PaymentStudent[];
  payments: StudentPayment[];
  settings: PaymentSettings;
};

async function call(name: string, args?: Record<string, unknown>) {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data as unknown;
}

// Student ---------------------------------------------------------------------

export async function fetchMyPayment(): Promise<MyPayment | null> {
  return (await call('my_payment')) as MyPayment | null;
}

export async function claimMyPayment(paymentId: string): Promise<MyPayment | null> {
  return (await call('claim_my_payment', { p_payment_id: paymentId })) as MyPayment | null;
}

// Admin -----------------------------------------------------------------------

const PAYMENT_SELECT = 'id, student_id, cycle_date, due_date, status, claimed_at, paid_at, amount';

export async function fetchPaymentsOverview(): Promise<PaymentsOverview> {
  const paidSince = new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString();
  const [students, payments, settings, tokens] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, display_name, earnings_contribution')
      .eq('role', 'student')
      .eq('is_active', true)
      .order('display_name'),
    supabase
      .from('student_payments')
      .select(PAYMENT_SELECT)
      .or(`status.neq.paid,paid_at.gte."${paidSince}"`)
      .order('due_date'),
    supabase
      .from('payment_settings')
      .select('organization_id, list_price, legacy_price, legacy_code, reminders_enabled')
      .single(),
    supabase.from('push_tokens').select('user_id'),
  ]);

  for (const result of [students, payments, settings, tokens]) {
    if (result.error) throw result.error;
  }

  const withDevice = new Set((tokens.data ?? []).map((row) => row.user_id as string));
  const row = settings.data!;

  return {
    students: (students.data ?? []).map((student) => ({
      id: student.id as string,
      name: student.display_name as string,
      paying: Number(student.earnings_contribution) > 0,
      legacy: Number(student.earnings_contribution) === 5000,
      hasDevice: withDevice.has(student.id as string),
    })),
    payments: (payments.data ?? []).map((payment) => ({
      id: payment.id as string,
      studentId: payment.student_id as string,
      cycleDate: payment.cycle_date as string,
      dueDate: payment.due_date as string,
      status: payment.status as PaymentStatus,
      claimedAt: payment.claimed_at as string | null,
      paidAt: payment.paid_at as string | null,
      amount: payment.amount as number | null,
    })),
    settings: {
      organizationId: row.organization_id as string,
      listPrice: row.list_price as number,
      legacyPrice: row.legacy_price as number,
      legacyCode: row.legacy_code as string,
      remindersEnabled: row.reminders_enabled as boolean,
    },
  };
}

/** Claims to check plus overdue payments, for the admin top bar. */
export async function fetchPaymentAttentionCount(todayKey: string): Promise<number> {
  const { data, error } = await supabase
    .from('student_payments')
    .select('status, profiles!inner(is_active, earnings_contribution)')
    .eq('profiles.is_active', true)
    .gt('profiles.earnings_contribution', 0)
    .or(`status.eq.claimed,and(status.eq.pending,due_date.lt.${todayKey})`);
  if (error) throw error;
  return data?.length ?? 0;
}

export const setPaymentDate = (studentId: string, date: string) =>
  call('admin_set_payment_date', { p_student_id: studentId, p_date: date });

export const postponePayment = (paymentId: string, dueDate: string) =>
  call('admin_postpone_payment', { p_payment_id: paymentId, p_due_date: dueDate });

export const markPaymentPaid = (paymentId: string) =>
  call('admin_mark_payment_paid', { p_payment_id: paymentId });

export const undoPaymentPaid = (paymentId: string) =>
  call('admin_undo_payment_paid', { p_payment_id: paymentId });

export const rejectPaymentClaim = (paymentId: string) =>
  call('admin_reject_payment_claim', { p_payment_id: paymentId });

export const stopPaymentTracking = (studentId: string) =>
  call('admin_stop_payment_tracking', { p_student_id: studentId });

export async function updatePaymentSettings(
  organizationId: string,
  patch: { remindersEnabled?: boolean; legacyCode?: string },
): Promise<void> {
  const row: Record<string, unknown> = {};
  if (patch.remindersEnabled !== undefined) row.reminders_enabled = patch.remindersEnabled;
  if (patch.legacyCode !== undefined) row.legacy_code = patch.legacyCode.trim();
  const { error } = await supabase
    .from('payment_settings')
    .update(row)
    .eq('organization_id', organizationId);
  if (error) throw error;
}
