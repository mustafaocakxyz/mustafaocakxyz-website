import type { CoachFormAnswers } from './types';

type Draft = {
  respondentName: string;
  answers: CoachFormAnswers;
  stepIndex: number;
  submittedAt?: string;
};

const prefix = 'coach-form-draft:';

function keyFor(slug: string) {
  return `${prefix}${slug}`;
}

export function loadDraft(slug: string): Draft | null {
  try {
    const raw = window.localStorage.getItem(keyFor(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Draft;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      respondentName: typeof parsed.respondentName === 'string' ? parsed.respondentName : '',
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      stepIndex: typeof parsed.stepIndex === 'number' ? parsed.stepIndex : 0,
      submittedAt: typeof parsed.submittedAt === 'string' ? parsed.submittedAt : undefined,
    };
  } catch {
    return null;
  }
}

export function saveDraft(slug: string, draft: Draft) {
  try {
    window.localStorage.setItem(keyFor(slug), JSON.stringify(draft));
  } catch {
    /* ignore quota */
  }
}
