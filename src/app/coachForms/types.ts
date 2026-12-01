export type CoachFormQuestionType = 'textarea' | 'text';

export type CoachFormQuestion = {
  id: string;
  label: string;
  hint?: string;
  type: CoachFormQuestionType;
  required: boolean;
  rows: number;
  placeholder?: string;
};

export type CoachFormStep = {
  id: string;
  title: string;
  description?: string;
  questions: CoachFormQuestion[];
};

export type CoachFormDefinition = {
  collectName: boolean;
  defaultRespondentName: string;
  submitLabel: string;
  steps: CoachFormStep[];
};

export type CoachFormPublic = {
  slug: string;
  title: string;
  subtitle: string;
  definition: CoachFormDefinition;
};

export type CoachFormAnswers = Record<string, string>;

export type CoachFormSubmissionSummary = {
  id: string;
  formSlug: string;
  formTitle: string;
  respondentName: string;
  submittedAt: string;
};

export type CoachFormSubmissionDetail = CoachFormSubmissionSummary & {
  answers: CoachFormAnswers;
  definition: CoachFormDefinition;
};
