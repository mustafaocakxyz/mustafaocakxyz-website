import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FileText, Image, Mic, Send } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  CHAT_PAGE_SIZE,
  chatAttachmentFileName,
  createChatAttachmentSignedUrl,
  ensureChatThread,
  fetchChatMessages,
  prefetchChatAttachmentUrls,
  recentChatAttachmentPaths,
  sendChatAttachmentMessage,
  sendChatTextMessage,
  subscribeChatMessages,
} from '../api/appData';
import { useAppAuth } from '../AppAuthContext';
import {
  StudentPageBody,
  StudentPageFrame,
  StudentPanelCard,
  StudentShell,
  StudentSubActions,
  StudentSubLink,
  StudentSubTitle,
  StudentSubTopBar,
} from '../components/StudentShell';
import { preview as t } from '../preview/adminPreviewTheme';
import {
  ContentSub,
  ErrorText,
  LoadingText,
} from '../preview/AdminPreviewUi';
import type { ChatMessage } from '../types';
import { useChatListStickToBottom } from '../utils/chatListScroll';
import { getCachedChatSignedUrlSync } from '../utils/chatSignedUrlCache';
import {
  cancelBrowserVoiceRecording,
  startBrowserVoiceRecording,
  stopBrowserVoiceRecording,
} from '../utils/voiceRecording';

const ChatPanel = styled(StudentPanelCard)`
  flex: 1;
  min-height: 0;
  height: calc(100dvh - 148px);
  max-height: calc(100dvh - 148px);
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
  background: transparent;
  border-color: transparent;
  box-shadow: none;

  @media (min-width: 640px) {
    height: calc(100dvh - 160px);
    max-height: calc(100dvh - 160px);
    min-height: 420px;
    gap: 12px;
  }
`;

const ChatPanelHead = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const MessageList = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 8px 4px;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
    display: none;
  }
`;

const ComposerWrap = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MessageRow = styled.div<{ $mine: boolean }>`
  display: flex;
  align-items: flex-end;
  gap: 8px;
  align-self: ${({ $mine }) => ($mine ? 'flex-end' : 'flex-start')};
  max-width: min(88%, 480px);
`;

const CoachMark = styled.span`
  width: 28px;
  height: 28px;
  border-radius: 10px;
  flex: none;
  display: grid;
  place-items: center;
  background: #e35a9a;
  color: #fff;
  font-size: 13px;
  font-weight: 750;
  box-shadow: 0 4px 10px rgba(227, 90, 154, 0.35);
`;

const Bubble = styled.div<{ $mine: boolean }>`
  min-width: 0;
  box-sizing: border-box;
  padding: 9px 12px 7px;
  border-radius: ${({ $mine }) => ($mine ? '18px 18px 5px 18px' : '18px 18px 18px 5px')};
  border: 0;
  background: ${({ $mine }) => ($mine ? 'rgba(255,255,255,0.14)' : '#12161c')};
  border: 1px solid ${({ $mine }) => ($mine ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)')};
  color: #fff;
  font-size: 15px;
  font-weight: 550;
  line-height: 1.35;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 16px rgba(0, 0, 0, 0.25);
`;

const Meta = styled.span<{ $mine?: boolean }>`
  display: block;
  margin-top: 3px;
  font-size: 11px;
  font-weight: 650;
  color: ${({ $mine }) => ($mine ? 'rgba(255,255,255,0.75)' : '#93a4ba')};
`;

const AttachmentImage = styled.img`
  display: block;
  max-width: min(100%, 260px);
  max-height: 200px;
  border-radius: ${t.radiusSm};
  margin-bottom: 6px;
  cursor: pointer;
`;

const AttachmentLink = styled.a`
  display: inline-block;
  margin-bottom: 6px;
  color: rgba(191, 219, 254, 0.98);
  font-weight: 700;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`;

const AttachRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  width: 100%;
`;

const VoicePlayerRow = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 6px;
  max-width: 100%;
  min-width: 0;
  width: min(100%, 220px);
  padding: 8px 12px 8px 8px;
  border-radius: 999px;
  border: 1px solid ${t.borderStrong};
  background: ${t.panel2};
  color: ${t.text};
  font-family: inherit;
  cursor: pointer;
  text-align: left;

  &:hover {
    border-color: ${t.accentBorder};
  }
`;

const VoicePlayIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  font-size: 0.85rem;
  flex-shrink: 0;
`;

const VoiceMeta = styled.span`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const VoiceTitle = styled.span`
  font-size: 0.84rem;
  font-weight: 700;
  color: ${t.text};
`;

const VoiceDuration = styled.span`
  font-size: 0.75rem;
  color: ${t.muted};
`;

const AttachButton = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: #d5dee8;
  font-size: 11px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;

  span {
    width: 42px;
    height: 42px;
    border-radius: 14px;
    display: grid;
    place-items: center;
    background: #12161c;
    color: #c5d0dc;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 14px rgba(0, 0, 0, 0.25);
  }

  input {
    display: none;
  }
`;

const VoiceButton = styled.button<{ $active?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ $active }) => ($active ? '#f87171' : '#d5dee8')};
  font-size: 11px;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;

  span {
    width: 42px;
    height: 42px;
    border-radius: 14px;
    display: grid;
    place-items: center;
    background: ${({ $active }) => ($active ? 'rgba(248, 113, 113, 0.16)' : '#12161c')};
    color: ${({ $active }) => ($active ? '#f87171' : '#c5d0dc')};
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 8px 14px rgba(0, 0, 0, 0.25);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const Composer = styled.form`
  display: flex;
  gap: 8px;
  align-items: flex-end;
`;

const ComposerInput = styled.textarea`
  flex: 1;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
  min-height: 46px;
  max-height: 120px;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: #101318;
  color: #f4f7fb;
  font-size: 0.92rem;
  font-family: inherit;
  resize: vertical;
  outline: none;

  &:focus {
    border-color: ${t.accentBorder};
  }

  &:disabled {
    opacity: 0.55;
  }
`;

const SendButton = styled.button`
  width: 46px;
  height: 46px;
  flex: none;
  display: grid;
  place-items: center;
  padding: 0;
  border-radius: 16px;
  border: 0;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.28);
  color: white;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    box-shadow: none;
  }
`;

const EmptyChat = styled.p`
  margin: auto;
  color: ${t.mutedSoft};
  text-align: center;
`;

function formatClock(iso: string): string {
  return new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

function formatAudioMs(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${String(sec).padStart(2, '0')}`;
}

function StudentVoicePlayer({ url }: { url: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [durationMs, setDurationMs] = useState<number | null>(null);
  const [positionMs, setPositionMs] = useState(0);

  useEffect(() => {
    const audio = new Audio(url);
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onLoaded = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDurationMs(audio.duration * 1000);
      }
    };
    const onTimeUpdate = () => setPositionMs(audio.currentTime * 1000);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      setPlaying(false);
      setPositionMs(0);
      audio.currentTime = 0;
    };

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('durationchange', onLoaded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('durationchange', onLoaded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audioRef.current = null;
    };
  }, [url]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      if (audio.paused) {
        await audio.play();
      } else {
        audio.pause();
      }
    } catch {
      setPlaying(false);
    }
  };

  const durationLabel =
    durationMs != null
      ? `${formatAudioMs(positionMs)} / ${formatAudioMs(durationMs)}`
      : playing
        ? 'Oynatılıyor…'
        : 'Süre yükleniyor…';

  return (
    <VoicePlayerRow type="button" onClick={() => void toggle()}>
      <VoicePlayIcon aria-hidden>{playing ? '⏸' : '▶'}</VoicePlayIcon>
      <VoiceMeta>
        <VoiceTitle>Sesli mesaj</VoiceTitle>
        <VoiceDuration>{durationLabel}</VoiceDuration>
      </VoiceMeta>
    </VoicePlayerRow>
  );
}

function MessageAttachment({ message }: { message: ChatMessage }) {
  const [url, setUrl] = useState<string | null>(() =>
    message.attachmentPath ? getCachedChatSignedUrlSync(message.attachmentPath) : null,
  );

  useEffect(() => {
    if (!message.attachmentPath) return;
    const cached = getCachedChatSignedUrlSync(message.attachmentPath);
    if (cached) {
      setUrl(cached);
      return;
    }
    let mounted = true;
    void createChatAttachmentSignedUrl(message.attachmentPath)
      .then((signed) => {
        if (mounted) setUrl(signed);
      })
      .catch(() => {
        if (mounted) setUrl(null);
      });
    return () => {
      mounted = false;
    };
  }, [message.attachmentPath]);

  if (!message.attachmentPath) return null;
  if (!url) return <Meta>Ek yükleniyor…</Meta>;

  const fileName = chatAttachmentFileName(message.attachmentPath);

  if (message.messageType === 'image') {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        <AttachmentImage src={url} alt={fileName} loading="lazy" decoding="async" />
      </a>
    );
  }

  if (message.messageType === 'voice') {
    return <StudentVoicePlayer url={url} />;
  }

  return (
    <AttachmentLink href={url} target="_blank" rel="noopener noreferrer">
      📄 {fileName}
    </AttachmentLink>
  );
}

export function StudentChatPage() {
  const { user, isLoading } = useAppAuth();
  const [threadId, setThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [chatLoading, setChatLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const loadingOlderRef = useRef(false);
  const { stickToBottomRef, resetStick, onScroll } = useChatListStickToBottom(
    listRef,
    `${threadId ?? ''}:${chatLoading}`,
  );

  useEffect(() => {
    if (!user || user.role !== 'student') return;
    const studentId = user.id;

    let mounted = true;
    let unsubscribe = () => {};

    setChatLoading(true);
    setError('');
    setMessages([]);
    setThreadId(null);
    setHasMore(false);
    resetStick();

    void (async () => {
      try {
        const thread = await ensureChatThread(studentId);
        if (!mounted) return;
        setThreadId(thread.id);
        const rows = await fetchChatMessages(thread.id, { limit: CHAT_PAGE_SIZE });
        if (!mounted) return;
        setMessages(rows);
        setHasMore(rows.length >= CHAT_PAGE_SIZE);
        void prefetchChatAttachmentUrls(recentChatAttachmentPaths(rows));
        unsubscribe = subscribeChatMessages(
          thread.id,
          (message) => {
            stickToBottomRef.current = true;
            setMessages((current) => {
              if (current.some((entry) => entry.id === message.id)) return current;
              return [...current, message];
            });
            if (message.attachmentPath) {
              void prefetchChatAttachmentUrls([message.attachmentPath]);
            }
          },
          {
            onUpdate: (message) => {
              setMessages((current) =>
                current.map((entry) => (entry.id === message.id ? message : entry)),
              );
            },
            onDelete: (messageId) => {
              setMessages((current) => current.filter((entry) => entry.id !== messageId));
            },
          },
        );
      } catch {
        if (mounted) setError('Sohbet yüklenemedi.');
      } finally {
        if (mounted) setChatLoading(false);
      }
    })();

    return () => {
      mounted = false;
      unsubscribe();
      void cancelBrowserVoiceRecording();
    };
  }, [user?.id, user?.role]);

  const loadOlder = async () => {
    if (!threadId || loadingOlderRef.current || !hasMore || messages.length === 0) return;
    const el = listRef.current;
    const previousHeight = el?.scrollHeight ?? 0;
    loadingOlderRef.current = true;
    setLoadingOlder(true);
    stickToBottomRef.current = false;
    try {
      const older = await fetchChatMessages(threadId, {
        limit: CHAT_PAGE_SIZE,
        before: messages[0].createdAt,
      });
      if (older.length < CHAT_PAGE_SIZE) setHasMore(false);
      setMessages((current) => {
        const seen = new Set(current.map((entry) => entry.id));
        const unique = older.filter((entry) => !seen.has(entry.id));
        return unique.length ? [...unique, ...current] : current;
      });
      requestAnimationFrame(() => {
        if (!el) return;
        el.scrollTop = el.scrollHeight - previousHeight;
      });
    } catch {
      setError('Eski mesajlar yüklenemedi.');
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  };

  if (isLoading) {
    return (
      <StudentShell>
        <StudentPageFrame>
          <LoadingText>Yükleniyor...</LoadingText>
        </StudentPageFrame>
      </StudentShell>
    );
  }

  if (!user) return <Navigate to="/app" replace />;
  if (user.role !== 'student') return <Navigate to="/app/admin" replace />;

  const appendMessage = (message: ChatMessage) => {
    setMessages((current) => {
      if (current.some((entry) => entry.id === message.id)) return current;
      return [...current, message];
    });
  };

  const handleSend = async (event: FormEvent) => {
    event.preventDefault();
    if (!threadId || !draft.trim() || sending) return;
    setSending(true);
    setError('');
    const text = draft;
    setDraft('');
    try {
      appendMessage(await sendChatTextMessage(threadId, user.id, text));
    } catch {
      setDraft(text);
      setError('Mesaj gönderilemedi.');
    } finally {
      setSending(false);
    }
  };

  const handleFile = async (file: File | undefined, messageType: 'image' | 'document') => {
    if (!file || !threadId || sending || recording) return;
    setSending(true);
    setError('');
    try {
      appendMessage(
        await sendChatAttachmentMessage({
          threadId,
          senderId: user.id,
          messageType,
          fileName: file.name,
          contentType: file.type || (messageType === 'image' ? 'image/jpeg' : 'application/pdf'),
          data: file,
          caption: draft.trim() || undefined,
        }),
      );
      setDraft('');
    } catch {
      setError(messageType === 'image' ? 'Görsel gönderilemedi.' : 'Belge gönderilemedi.');
    } finally {
      setSending(false);
      if (imageInputRef.current) imageInputRef.current.value = '';
      if (docInputRef.current) docInputRef.current.value = '';
    }
  };

  const handleToggleVoice = async () => {
    if (!threadId || sending) return;

    if (!recording) {
      try {
        await startBrowserVoiceRecording();
        setRecording(true);
        setError('');
      } catch {
        setError('Mikrofon izni gerekli veya kayıt başlatılamadı.');
        void cancelBrowserVoiceRecording();
      }
      return;
    }

    setRecording(false);
    setSending(true);
    try {
      const voice = await stopBrowserVoiceRecording();
      appendMessage(
        await sendChatAttachmentMessage({
          threadId,
          senderId: user.id,
          messageType: 'voice',
          fileName: voice.fileName,
          contentType: voice.contentType,
          data: voice.blob,
        }),
      );
    } catch {
      setError('Sesli mesaj gönderilemedi.');
      void cancelBrowserVoiceRecording();
    } finally {
      setSending(false);
    }
  };

  return (
    <StudentShell>
      <StudentSubTopBar>
        <StudentSubTitle>Sohbet</StudentSubTitle>
        <StudentSubActions>
          <StudentSubLink to="/app/student/denemeler">Denemeler</StudentSubLink>
          <StudentSubLink to="/app/student">← Panele dön</StudentSubLink>
        </StudentSubActions>
      </StudentSubTopBar>

      <StudentPageBody>
        <StudentPageFrame>
          <ContentSub>Admin ile sohbet</ContentSub>
          {error ? <ErrorText>{error}</ErrorText> : null}

          <ChatPanel>
            <ChatPanelHead>
              {chatLoading ? <LoadingText>Sohbet yükleniyor...</LoadingText> : null}
            </ChatPanelHead>
            <MessageList
              ref={listRef}
              onScroll={(event) => onScroll(event, () => void loadOlder())}
            >
              {loadingOlder ? <LoadingText>Eski mesajlar yükleniyor...</LoadingText> : null}
              {!chatLoading && messages.length === 0 ? (
                <EmptyChat>Henüz mesaj yok. İlk mesajı sen yazabilirsin.</EmptyChat>
              ) : null}
              {messages.map((message) => {
                const mine = message.senderId === user.id;
                return (
                  <MessageRow key={message.id} $mine={mine}>
                    {mine ? null : <CoachMark>M</CoachMark>}
                    <Bubble $mine={mine}>
                      <MessageAttachment message={message} />
                      {message.body ? message.body : null}
                      <Meta $mine={mine}>
                        {formatClock(message.createdAt)}
                        {message.editedAt ? ' · düzenlendi' : ''}
                      </Meta>
                    </Bubble>
                  </MessageRow>
                );
              })}
            </MessageList>
            <ComposerWrap>
              <AttachRow>
                <AttachButton>
                  <span>
                    <Image size={18} />
                  </span>
                  Görsel
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    disabled={!threadId || sending || recording}
                    onChange={(event) => void handleFile(event.target.files?.[0], 'image')}
                  />
                </AttachButton>
                <AttachButton>
                  <span>
                    <FileText size={18} />
                  </span>
                  Belge
                  <input
                    ref={docInputRef}
                    type="file"
                    accept=".pdf,.txt,.doc,.docx,application/pdf,text/plain"
                    disabled={!threadId || sending || recording}
                    onChange={(event) => void handleFile(event.target.files?.[0], 'document')}
                  />
                </AttachButton>
                <VoiceButton
                  type="button"
                  $active={recording}
                  disabled={!threadId || sending}
                  onClick={() => void handleToggleVoice()}
                >
                  <span>
                    <Mic size={18} />
                  </span>
                  {recording ? 'Durdur' : 'Ses'}
                </VoiceButton>
              </AttachRow>
              <Composer onSubmit={(event) => void handleSend(event)}>
                <ComposerInput
                  value={draft}
                  placeholder="Mesaj yaz..."
                  disabled={!threadId || sending}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      void handleSend(event as unknown as FormEvent);
                    }
                  }}
                />
                <SendButton type="submit" aria-label="Gönder" disabled={!threadId || sending || !draft.trim()}>
                  <Send size={18} />
                </SendButton>
              </Composer>
            </ComposerWrap>
          </ChatPanel>
        </StudentPageFrame>
      </StudentPageBody>
    </StudentShell>
  );
}
