import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import styled from 'styled-components';
import { getCoachFormSubmission, listCoachFormSubmissions } from '../coachForms/adminApi';
import { questionCount } from '../coachForms/parseDefinition';
import type { CoachFormSubmissionDetail, CoachFormSubmissionSummary } from '../coachForms/types';
import { useAppAuth } from '../AppAuthContext';
import { preview as t } from '../preview/adminPreviewTheme';
import {
  ContentCard,
  ContentSub,
  ContentTitle,
  CountBadge,
  DashboardGrid,
  EmptyState,
  PreviewBody,
  PreviewFrame,
  PreviewShell,
  PreviewTopBar,
  SearchInput,
  Sidebar,
  SidebarHead,
  SidebarTitle,
  StudentCardButton,
  StudentListScroll,
  StudentName,
  TopBarActions,
  TopBarButton,
  TopBarEnd,
  TopBarTitle,
} from '../preview/AdminPreviewUi';

function formatWhen(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
}

export function AdminFormResultsPage() {
  const { user, isLoading } = useAppAuth();
  const [rows, setRows] = useState<CoachFormSubmissionSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<CoachFormSubmissionDetail | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [detailError, setDetailError] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    let cancelled = false;
    setLoadingList(true);
    void (async () => {
      const result = await listCoachFormSubmissions();
      if (cancelled) return;
      if (!result.ok) {
        setError(result.error);
        setLoadingList(false);
        return;
      }
      setRows(result.data);
      setSelectedId((current) => current ?? result.data[0]?.id ?? null);
      setLoadingList(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    let cancelled = false;
    setLoadingDetail(true);
    setDetailError('');
    void (async () => {
      const result = await getCoachFormSubmission(selectedId);
      if (cancelled) return;
      if (!result.ok) {
        setDetail(null);
        setDetailError(result.error);
        setLoadingDetail(false);
        return;
      }
      setDetail(result.data);
      setLoadingDetail(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('tr-TR');
    if (!needle) return rows;
    return rows.filter((row) =>
      `${row.respondentName} ${row.formTitle} ${row.formSlug}`.toLocaleLowerCase('tr-TR').includes(needle),
    );
  }, [rows, query]);

  if (isLoading) {
    return (
      <PreviewShell>
        <PreviewBody>
          <EmptyState>Yükleniyor…</EmptyState>
        </PreviewBody>
      </PreviewShell>
    );
  }

  if (!user) return <Navigate to="/app" replace />;
  if (user.role !== 'admin') return <Navigate to="/app/student" replace />;

  return (
    <PreviewShell>
      <PreviewTopBar>
        <TopBarTitle>Form Sonuçları</TopBarTitle>
        <TopBarActions>
          <TopBarButton as={Link} to="/app/admin">
            ← Admin paneline dön
          </TopBarButton>
        </TopBarActions>
        <TopBarEnd />
      </PreviewTopBar>

      <PreviewBody>
        <PreviewFrame>
          {error ? <EmptyState>{error}</EmptyState> : null}
          <DashboardGrid>
            <Sidebar>
              <SidebarHead>
                <SidebarTitle>Gönderimler</SidebarTitle>
                <CountBadge>{filtered.length}</CountBadge>
              </SidebarHead>
              <SearchInput
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="İsim veya form ara..."
                aria-label="Form sonuçlarında ara"
              />
              <StudentListScroll>
                {loadingList ? <EmptyState>Yükleniyor…</EmptyState> : null}
                {!loadingList && filtered.length === 0 ? <EmptyState>Henüz gönderim yok.</EmptyState> : null}
                {filtered.map((row) => (
                  <StudentCardButton
                    key={row.id}
                    type="button"
                    $selected={row.id === selectedId}
                    onClick={() => setSelectedId(row.id)}
                  >
                    <StudentName>{row.respondentName || row.formTitle}</StudentName>
                    <RowMeta>
                      {row.formTitle}
                      <span> · {formatWhen(row.submittedAt)}</span>
                    </RowMeta>
                  </StudentCardButton>
                ))}
              </StudentListScroll>
            </Sidebar>

            <DetailPane>
              {loadingDetail ? <EmptyState>Yanıtlar yükleniyor…</EmptyState> : null}
              {!loadingDetail && detailError ? <EmptyState>{detailError}</EmptyState> : null}
              {!loadingDetail && !detail && !detailError ? (
                <EmptyState>Soldan bir gönderim seç.</EmptyState>
              ) : null}
              {!loadingDetail && detail ? (
                <>
                  <ContentCard>
                    <ContentTitle>{detail.respondentName || detail.formTitle}</ContentTitle>
                    <ContentSub>
                      {detail.formTitle}
                      {detail.formSlug ? ` · /form/${detail.formSlug}` : ''}
                      {' · '}
                      {formatWhen(detail.submittedAt)}
                      {' · '}
                      {questionCount(detail.definition)} soru
                    </ContentSub>
                  </ContentCard>
                  {detail.definition.steps.map((step) => (
                    <ContentCard key={step.id}>
                      <ContentTitle>{step.title}</ContentTitle>
                      {step.questions.map((question) => (
                        <AnswerBlock key={question.id}>
                          <QuestionPrompt>{question.label}</QuestionPrompt>
                          {question.hint ? <Hint>{question.hint}</Hint> : null}
                          <AnswerText>
                            {detail.answers[question.id]?.trim() || '—'}
                          </AnswerText>
                        </AnswerBlock>
                      ))}
                    </ContentCard>
                  ))}
                </>
              ) : null}
            </DetailPane>
          </DashboardGrid>
        </PreviewFrame>
      </PreviewBody>
    </PreviewShell>
  );
}

const RowMeta = styled.span`
  display: block;
  margin-top: 2px;
  font-size: 0.72rem;
  font-weight: 700;
  color: ${t.muted};
`;

const DetailPane = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`;

const AnswerBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 10px;
  border-top: 1px solid ${t.border};

  &:first-of-type {
    border-top: 0;
    padding-top: 0;
  }
`;

const QuestionPrompt = styled.p`
  margin: 0;
  font-size: 0.92rem;
  font-weight: 800;
  line-height: 1.45;
`;

const Hint = styled.p`
  margin: 0;
  font-size: 0.8rem;
  color: ${t.muted};
`;

const AnswerText = styled.p`
  margin: 0;
  white-space: pre-wrap;
  font-size: 0.95rem;
  line-height: 1.55;
  color: ${t.text};
`;
