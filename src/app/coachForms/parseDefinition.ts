import type {
  CoachFormAnswers,
  CoachFormDefinition,
  CoachFormQuestion,
  CoachFormQuestionType,
  CoachFormStep,
} from './types';

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readString(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function readBool(value: unknown, fallback: boolean) {
  return typeof value === 'boolean' ? value : fallback;
}

function readPositiveInt(value: unknown, fallback: number, max: number) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(1, Math.round(value)));
}

function readQuestionType(value: unknown): CoachFormQuestionType {
  return value === 'text' ? 'text' : 'textarea';
}

function parseQuestion(value: unknown): CoachFormQuestion | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = readString(row.id).slice(0, 80);
  const label = readString(row.label);
  if (!id || !label) return null;
  const hint = readString(row.hint);
  const placeholder = readString(row.placeholder);
  return {
    id,
    label,
    type: readQuestionType(row.type),
    required: readBool(row.required, false),
    rows: readPositiveInt(row.rows, 8, 24),
    ...(hint ? { hint } : {}),
    ...(placeholder ? { placeholder } : {}),
  };
}

function parseStep(value: unknown): CoachFormStep | null {
  const row = asRecord(value);
  if (!row) return null;
  const id = readString(row.id).slice(0, 80);
  const title = readString(row.title);
  if (!id || !title || !Array.isArray(row.questions)) return null;
  const questions = row.questions.map(parseQuestion).filter((item): item is CoachFormQuestion => item !== null);
  if (questions.length === 0) return null;
  const description = readString(row.description);
  return {
    id,
    title,
    questions,
    ...(description ? { description } : {}),
  };
}

export function parseDefinition(raw: unknown): CoachFormDefinition | null {
  const row = asRecord(raw);
  if (!row || !Array.isArray(row.steps)) return null;
  const steps = row.steps.map(parseStep).filter((item): item is CoachFormStep => item !== null);
  if (steps.length === 0) return null;
  return {
    collectName: readBool(row.collectName, false),
    defaultRespondentName: readString(row.defaultRespondentName).slice(0, 80),
    submitLabel: readString(row.submitLabel) || 'Gönder',
    steps,
  };
}

export function emptyAnswers(definition: CoachFormDefinition): CoachFormAnswers {
  const answers: CoachFormAnswers = {};
  for (const step of definition.steps) {
    for (const question of step.questions) {
      answers[question.id] = '';
    }
  }
  return answers;
}

export function normalizeAnswers(raw: unknown, definition: CoachFormDefinition): CoachFormAnswers {
  const answers = emptyAnswers(definition);
  const row = asRecord(raw);
  if (!row) return answers;
  for (const question of definition.steps.flatMap((step) => step.questions)) {
    const value = row[question.id];
    answers[question.id] = typeof value === 'string' ? value : '';
  }
  return answers;
}

export function missingRequired(definition: CoachFormDefinition, answers: CoachFormAnswers, stepIndex?: number) {
  const steps = stepIndex == null ? definition.steps : [definition.steps[stepIndex]];
  return steps.flatMap((step) =>
    step.questions.filter((question) => question.required && !answers[question.id]?.trim()).map((question) => question.id),
  );
}

export function questionCount(definition: CoachFormDefinition) {
  return definition.steps.reduce((sum, step) => sum + step.questions.length, 0);
}
