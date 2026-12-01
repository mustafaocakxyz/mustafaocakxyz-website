import { supabase } from '../../lib/supabase';
import { parseDefinition } from './parseDefinition';
import type { CoachFormAnswers, CoachFormSubmissionDetail, CoachFormSubmissionSummary } from './types';

export type AdminFormResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function transportMessage(error: { message?: string } | null, fallback: string) {
  const message = error?.message ?? '';
  if (/failed to fetch|network|load failed|networkerror/i.test(message)) {
    return 'Bağlantı kurulamadı.';
  }
  return fallback;
}

function readAnswers(raw: unknown): CoachFormAnswers {
  const row = asRecord(raw);
  if (!row) return {};
  const answers: CoachFormAnswers = {};
  for (const [key, value] of Object.entries(row)) {
    if (typeof value === 'string') answers[key] = value;
  }
  return answers;
}

function readSummary(value: unknown): CoachFormSubmissionSummary | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = readString(row.id);
  const submittedAt = readString(row.submittedAt);
  if (!id || !submittedAt) return null;
  return {
    id,
    formSlug: readString(row.formSlug),
    formTitle: readString(row.formTitle),
    respondentName: readString(row.respondentName),
    submittedAt,
  };
}

export async function listCoachFormSubmissions(): Promise<AdminFormResult<CoachFormSubmissionSummary[]>> {
  const { data, error } = await supabase.rpc('coach_form_admin_list');
  if (error) return { ok: false, error: transportMessage(error, 'Kayıtlar yüklenemedi.') };
  const payload = asRecord(data);
  if (!payload || payload.ok !== true) {
    return { ok: false, error: readString(payload?.error) || 'Kayıtlar yüklenemedi.' };
  }
  const rows = Array.isArray(payload.submissions) ? payload.submissions : [];
  return { ok: true, data: rows.map(readSummary).filter((item): item is CoachFormSubmissionSummary => item !== null) };
}

export async function getCoachFormSubmission(
  id: string,
): Promise<AdminFormResult<CoachFormSubmissionDetail>> {
  const { data, error } = await supabase.rpc('coach_form_admin_get', { p_id: id });
  if (error) return { ok: false, error: transportMessage(error, 'Kayıt yüklenemedi.') };
  const payload = asRecord(data);
  if (!payload || payload.ok !== true) {
    return { ok: false, error: readString(payload?.error) || 'Kayıt yüklenemedi.' };
  }
  const summary = readSummary(payload);
  const definition = parseDefinition(payload.definition);
  if (!summary || !definition) return { ok: false, error: 'Kayıt okunamadı.' };
  return {
    ok: true,
    data: {
      ...summary,
      answers: readAnswers(payload.answers),
      definition,
    },
  };
}
