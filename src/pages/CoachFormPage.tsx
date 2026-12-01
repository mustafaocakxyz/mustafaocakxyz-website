import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import styled from 'styled-components';
import { loadDraft, saveDraft } from '../app/coachForms/draft';
import { missingRequired, normalizeAnswers } from '../app/coachForms/parseDefinition';
import { fetchCoachForm, submitCoachForm } from '../app/coachForms/publicApi';
import type { CoachFormAnswers, CoachFormPublic } from '../app/coachForms/types';
import { preview as t } from '../app/preview/adminPreviewTheme';

export function CoachFormPage() {
  const { slug = '' } = useParams();
  const [form, setForm] = useState<CoachFormPublic | null>(null);
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [stepIndex, setStepIndex] = useState(0);
  const [respondentName, setRespondentName] = useState('');
  const [answers, setAnswers] = useState<CoachFormAnswers>({});
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedAt, setSubmittedAt] = useState('');

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');
    setForm(null);
    void (async () => {
      const result = await fetchCoachForm(slug);
      if (cancelled) return;
      if (!result.ok) {
        setLoadError(result.error);
        setLoading(false);
        return;
      }
      const loaded = result.data;
      const draft = loadDraft(slug);
      const nextAnswers = normalizeAnswers(draft?.answers, loaded.definition);
      const defaultName = loaded.definition.defaultRespondentName;
      setForm(loaded);
      setAnswers(nextAnswers);
      setRespondentName(draft?.respondentName || defaultName);
      setStepIndex(
        Math.min(
          Math.max(0, draft?.stepIndex ?? 0),
          Math.max(0, loaded.definition.steps.length - 1),
        ),
      );
      setSubmittedAt(draft?.submittedAt ?? '');
      document.title = loaded.title;
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  useEffect(() => {
    if (!form || submittedAt) return;
    saveDraft(slug, { respondentName, answers, stepIndex });
  }, [slug, form, respondentName, answers, stepIndex, submittedAt]);

  const step = form?.definition.steps[stepIndex];
  const isLast = Boolean(form && stepIndex === form.definition.steps.length - 1);
  const progress = useMemo(() => {
    if (!form) return '';
    return `${stepIndex + 1} / ${form.definition.steps.length}`;
  }, [form, stepIndex]);

  const setAnswer = (id: string, value: string) => {
    setAnswers((current) => ({ ...current, [id]: value }));
    setFieldErrors((current) => current.filter((item) => item !== id));
  };

  const goNext = () => {
    if (!form || !step) return;
    const missing = missingRequired(form.definition, answers, stepIndex);
    if (form.definition.collectName && stepIndex === 0 && !respondentName.trim()) {
      setFieldErrors(['respondentName', ...missing]);
      setSubmitError('Adını yaz, sonra devam et.');
      return;
    }
    if (missing.length > 0) {
      setFieldErrors(missing);
      setSubmitError('Bu adımdaki zorunlu soruları doldur.');
      return;
    }
    setSubmitError('');
    setStepIndex((current) => Math.min(current + 1, form.definition.steps.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setSubmitError('');
    setStepIndex((current) => Math.max(0, current - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async () => {
    if (!form || submitting) return;
    const missing = missingRequired(form.definition, answers);
    const name = respondentName.trim() || form.definition.defaultRespondentName;
    if (form.definition.collectName && !name) {
      setFieldErrors(['respondentName', ...missing]);
      setSubmitError('Adını yaz, sonra gönder.');
      return;
    }
    if (missing.length > 0) {
      setFieldErrors(missing);
      setSubmitError('Zorunlu soruları doldur, sonra gönder.');
      const firstMissingStep = form.definition.steps.findIndex((item) =>
        item.questions.some((question) => missing.includes(question.id)),
      );
      if (firstMissingStep >= 0) setStepIndex(firstMissingStep);
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    const result = await submitCoachForm(slug, name, answers);
    if (!result.ok) {
      setSubmitting(false);
      setSubmitError(result.error);
      return;
    }
    saveDraft(slug, {
      respondentName: name,
      answers,
      stepIndex,
      submittedAt: result.data.submittedAt,
    });
    setSubmittedAt(result.data.submittedAt);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <Shell>
        <Card>
          <Eyebrow>Form</Eyebrow>
          <Title>Yükleniyor</Title>
          <Copy>Sorular açılıyor.</Copy>
        </Card>
      </Shell>
    );
  }

  if (loadError || !form) {
    return (
      <Shell>
        <Card>
          <Eyebrow>Form</Eyebrow>
          <Title>Form bulunamadı</Title>
          <Copy>{loadError || 'Bu bağlantı artık geçerli değil.'}</Copy>
        </Card>
      </Shell>
    );
  }

  if (submittedAt) {
    const when = new Date(submittedAt).toLocaleString('tr-TR', {
      dateStyle: 'long',
      timeStyle: 'short',
    });
    return (
      <Shell>
        <Card>
          <Eyebrow>{form.title}</Eyebrow>
          <Title>Gönderildi</Title>
          <Copy>Yanıtların kaydedildi{when ? ` · ${when}` : ''}.</Copy>
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <FormWrap>
        <Header>
          <Eyebrow>Gelişim Programı</Eyebrow>
          <Title>{form.title}</Title>
          {form.subtitle ? <Copy>{form.subtitle}</Copy> : null}
          <Progress aria-label={`Adım ${progress}`}>Adım {progress}</Progress>
        </Header>

        <StepHead>
          <StepTitle>{step?.title}</StepTitle>
          {step?.description ? <Copy>{step.description}</Copy> : null}
        </StepHead>

        {form.definition.collectName && stepIndex === 0 ? (
          <QuestionCard>
            <QuestionLabel htmlFor="coach-form-name">Adın</QuestionLabel>
            <TextInput
              id="coach-form-name"
              value={respondentName}
              onChange={(event) => setRespondentName(event.target.value)}
              placeholder="Adın soyadın"
              $error={fieldErrors.includes('respondentName')}
            />
          </QuestionCard>
        ) : null}

        {step?.questions.map((question, index) => (
          <QuestionCard key={question.id}>
            <QuestionIndex>
              {index + 1} / {step.questions.length}
              {question.required ? '' : ' · isteğe bağlı'}
            </QuestionIndex>
            <QuestionLabel htmlFor={`q-${question.id}`}>{question.label}</QuestionLabel>
            {question.hint ? <Hint>{question.hint}</Hint> : null}
            {question.type === 'text' ? (
              <TextInput
                id={`q-${question.id}`}
                value={answers[question.id] ?? ''}
                onChange={(event) => setAnswer(question.id, event.target.value)}
                placeholder={question.placeholder}
                $error={fieldErrors.includes(question.id)}
              />
            ) : (
              <TextArea
                id={`q-${question.id}`}
                value={answers[question.id] ?? ''}
                onChange={(event) => setAnswer(question.id, event.target.value)}
                placeholder={question.placeholder ?? 'Yanıtını buraya yaz'}
                rows={question.rows}
                $error={fieldErrors.includes(question.id)}
              />
            )}
          </QuestionCard>
        ))}

        {submitError ? <ErrorText>{submitError}</ErrorText> : null}

        <Actions>
          {stepIndex > 0 ? (
            <GhostButton type="button" onClick={goBack} disabled={submitting}>
              Geri
            </GhostButton>
          ) : (
            <span />
          )}
          {isLast ? (
            <PrimaryButton type="button" onClick={() => void submit()} disabled={submitting}>
              {submitting ? 'Gönderiliyor' : form.definition.submitLabel}
            </PrimaryButton>
          ) : (
            <PrimaryButton type="button" onClick={goNext}>
              Devam
            </PrimaryButton>
          )}
        </Actions>
      </FormWrap>
    </Shell>
  );
}

const Shell = styled.div`
  min-height: 100vh;
  min-height: 100dvh;
  background: ${t.bg};
  color: ${t.text};
  font-family: ${t.font};
  padding: 32px 16px 72px;
`;

const FormWrap = styled.div`
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const Card = styled.section`
  width: 100%;
  max-width: 520px;
  margin: 12vh auto 0;
  padding: 28px 24px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Header = styled.header`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 4px 4px;
`;

const Eyebrow = styled.p`
  margin: 0;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${t.muted};
`;

const Title = styled.h1`
  margin: 0;
  font-size: 1.7rem;
  font-weight: 800;
  letter-spacing: -0.03em;
`;

const Copy = styled.p`
  margin: 0;
  color: ${t.muted};
  font-size: 0.98rem;
  line-height: 1.55;
`;

const Progress = styled.p`
  margin: 6px 0 0;
  font-size: 0.82rem;
  font-weight: 800;
  color: ${t.mutedSoft};
`;

const StepHead = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 4px 4px 0;
`;

const StepTitle = styled.h2`
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
`;

const QuestionCard = styled.section`
  padding: 18px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const QuestionIndex = styled.span`
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: ${t.mutedSoft};
`;

const QuestionLabel = styled.label`
  font-size: 1.02rem;
  font-weight: 700;
  line-height: 1.5;
`;

const Hint = styled.p`
  margin: 0;
  font-size: 0.88rem;
  line-height: 1.45;
  color: ${t.muted};
`;

const fieldChrome = `
  width: 100%;
  box-sizing: border-box;
  border-radius: ${t.radiusSm};
  border: 1px solid ${t.border};
  background: ${t.panel2};
  color: ${t.text};
  font: inherit;
  font-size: 0.98rem;
  line-height: 1.55;
  outline: none;

  &:focus {
    border-color: rgba(96, 165, 250, 0.55);
  }

  &::placeholder {
    color: ${t.mutedSoft};
  }
`;

const TextInput = styled.input<{ $error?: boolean }>`
  ${fieldChrome}
  padding: 12px 14px;
  border-color: ${({ $error }) => ($error ? t.danger : t.border)};
`;

const TextArea = styled.textarea<{ $error?: boolean }>`
  ${fieldChrome}
  min-height: 220px;
  padding: 14px;
  resize: vertical;
  border-color: ${({ $error }) => ($error ? t.danger : t.border)};
`;

const ErrorText = styled.p`
  margin: 0;
  color: ${t.danger};
  font-size: 0.9rem;
  font-weight: 700;
`;

const Actions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 0 24px;
`;

const GhostButton = styled.button`
  padding: 12px 18px;
  border-radius: 999px;
  border: 1px solid ${t.borderStrong};
  background: transparent;
  color: ${t.text};
  font: inherit;
  font-size: 0.92rem;
  font-weight: 800;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: default;
  }
`;

const PrimaryButton = styled.button`
  border: none;
  border-radius: 999px;
  padding: 12px 22px;
  background: #2563eb;
  color: white;
  font: inherit;
  font-size: 0.92rem;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(37, 99, 235, 0.28);

  &:hover:not(:disabled) {
    background: #1d4ed8;
  }

  &:disabled {
    opacity: 0.7;
    cursor: default;
  }
`;
