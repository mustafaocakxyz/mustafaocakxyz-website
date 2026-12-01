import { createClient } from '@supabase/supabase-js';
import { COACH_FORM_FALLBACKS } from './definitions';
import { parseDefinition } from './parseDefinition';
import type { CoachFormAnswers, CoachFormPublic } from './types';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');
}

const publicDb = createClient(url, anonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export type PublicFormResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; missing?: boolean };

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
    return 'Bağlantı kurulamadı. Biraz sonra tekrar dene.';
  }
  return fallback;
}

function readPublicForm(payload: Record<string, unknown>): CoachFormPublic | null {
  const slug = readString(payload.slug).trim();
  const title = readString(payload.title).trim();
  const definition = parseDefinition(payload.definition);
  if (!slug || !title || !definition) return null;
  return {
    slug,
    title,
    subtitle: readString(payload.subtitle).trim(),
    definition,
  };
}

export async function fetchCoachForm(slug: string): Promise<PublicFormResult<CoachFormPublic>> {
  const { data, error } = await publicDb.rpc('coach_form_public_get', {
    p_slug: slug,
  });
  if (error) {
    const fallback = COACH_FORM_FALLBACKS[slug];
    if (fallback && /could not find|does not exist|schema cache/i.test(error.message ?? '')) {
      return { ok: true, data: { slug, ...fallback } };
    }
    return { ok: false, error: transportMessage(error, 'Form yüklenemedi.') };
  }
  const payload = asRecord(data);
  if (!payload || payload.ok !== true) {
    const message = readString(payload?.error) || 'Form bulunamadı.';
    return { ok: false, error: message, missing: true };
  }
  const form = readPublicForm(payload);
  if (!form) return { ok: false, error: 'Form tanımı okunamadı.' };
  return { ok: true, data: form };
}

export async function submitCoachForm(
  slug: string,
  respondentName: string,
  answers: CoachFormAnswers,
): Promise<PublicFormResult<{ submittedAt: string }>> {
  const { data, error } = await publicDb.rpc('coach_form_public_submit', {
    p_slug: slug,
    p_respondent_name: respondentName,
    p_answers: answers,
  });
  if (error) return { ok: false, error: transportMessage(error, 'Gönderilemedi.') };
  const payload = asRecord(data);
  if (!payload || payload.ok !== true) {
    return { ok: false, error: readString(payload?.error) || 'Gönderilemedi.' };
  }
  const submittedAt = readString(payload.submittedAt);
  if (!submittedAt) return { ok: false, error: 'Gönderilemedi.' };
  return { ok: true, data: { submittedAt } };
}
