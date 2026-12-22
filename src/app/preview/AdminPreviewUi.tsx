import { useEffect, useRef } from 'react';
import styled, { css } from 'styled-components';
import { formatDayPill, toDateKey } from '../utils/dates';
import { adminPaint as paint, preview as t } from './adminPreviewTheme';

export const PreviewShell = styled.div`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  min-height: 100vh;
  min-height: 100dvh;
  overflow-x: clip;
  background: ${t.bg};
  color: ${t.text};
  font-family: ${t.font};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: stretch;
`;

export const PreviewTopBar = styled.header`
  width: 100%;
  box-sizing: border-box;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  min-height: 72px;
  padding: 16px 48px;
  border-bottom: 1px solid ${t.border};
  background: ${t.panel};

  @media (max-width: 1100px) {
    padding: 14px 32px;
  }

  @media (max-width: 900px) {
    grid-template-columns: 1fr;
    min-height: 0;
    padding: 14px 16px;
    justify-items: stretch;
  }
`;

export const TopBarTitle = styled.h1`
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${t.text};
  justify-self: start;
`;

export const TopBarActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
`;

export const TopBarButton = styled.button`
  padding: 9px 15px;
  border-radius: 999px;
  border: 1px solid ${t.borderStrong};
  background: ${t.panel2};
  color: ${t.muted};
  font: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;

  &:hover {
    border-color: ${paint.line(0.5)};
    color: ${t.text};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const TopBarIconButton = styled(TopBarButton)`
  width: 38px;
  height: 38px;
  padding: 0;
  justify-content: center;
  flex-shrink: 0;
`;

/** Chat entry in the top bar; fills orange when there are unread threads. */
export const ChatGlowButton = styled(TopBarButton)<{ $active?: boolean }>`
  gap: 8px;
  ${({ $active }) =>
    $active
      ? css`
          border-color: rgba(251, 146, 60, 0.85);
          background: ${paint.unreadFill};
          color: ${paint.unreadInk};
          font-weight: 800;
          box-shadow: ${paint.unreadShadow};

          &:hover {
            border-color: rgba(253, 186, 116, 0.95);
            background: ${paint.unreadHover};
            color: #ffffff;
          }
        `
      : ''}
`;

export const ChatUnreadBadge = styled.span<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 800;
  line-height: 1;
  border: 1px solid
    ${({ $active }) => ($active ? 'rgba(255, 247, 237, 0.55)' : t.borderStrong)};
  background: ${({ $active }) => ($active ? '#fff7ed' : t.panel)};
  color: ${({ $active }) => ($active ? '#9a3412' : t.muted)};
  box-shadow: ${({ $active }) =>
    $active ? '0 0 10px rgba(255, 247, 237, 0.35)' : 'none'};
`;

export const TopBarEnd = styled.div`
  justify-self: end;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;

  @media (max-width: 900px) {
    justify-self: stretch;
    justify-content: flex-start;
  }
`;

export const EarningsBadge = styled.button<{ $expanded?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ $expanded }) => ($expanded ? '10px' : '0')};
  min-width: ${({ $expanded }) => ($expanded ? 'auto' : '32px')};
  min-height: 32px;
  padding: ${({ $expanded }) => ($expanded ? '9px 14px' : '6px')};
  border-radius: 999px;
  border: 1px solid
    ${({ $expanded }) => ($expanded ? 'rgba(52, 211, 153, 0.35)' : 'transparent')};
  background: ${({ $expanded }) => ($expanded ? 'rgba(16, 185, 129, 0.12)' : 'transparent')};
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:hover {
    border-color: rgba(52, 211, 153, 0.45);
    background: rgba(16, 185, 129, 0.16);
  }
`;

export const LiveDotWrap = styled.span`
  position: relative;
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

export const LiveDotCore = styled.span`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 10px rgba(52, 211, 153, 0.7);
  z-index: 1;
`;

export const LiveDotPulse = styled.span`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.45);
  animation: previewEarningsBreath 1.8s ease-in-out infinite;

  @keyframes previewEarningsBreath {
    0%,
    100% {
      transform: scale(0.85);
      opacity: 0.7;
    }
    50% {
      transform: scale(2.1);
      opacity: 0;
    }
  }
`;

export const EarningsAmount = styled.span`
  font-size: 1.02rem;
  font-weight: 800;
  color: rgba(167, 243, 208, 0.98);
  letter-spacing: 0.01em;
  white-space: nowrap;
`;

export const PreviewBody = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  flex: 1;
  --preview-frame-max: 1180px;
  --preview-shift: 70px;
  --preview-frame-left: max(
    32px,
    calc((100% - var(--preview-frame-max)) / 2 - var(--preview-shift))
  );
`;

export const PreviewFrame = styled.div`
  width: 100%;
  max-width: var(--preview-frame-max);
  margin-left: var(--preview-frame-left);
  box-sizing: border-box;
  padding: 22px 48px 56px;
  display: flex;
  flex-direction: column;
  gap: 18px;

  @media (max-width: 1100px) {
    padding: 20px 32px 48px;
  }

  @media (max-width: 768px) {
    padding: 16px 16px 40px;
  }
`;

export const PreviewBanner = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  border-radius: ${t.radiusMd};
  border: 1px dashed ${t.accentBorder};
  background: ${t.accentSoft};
  color: ${t.muted};
  font-size: 0.85rem;
`;

export const PreviewLink = styled.a`
  color: ${t.text};
  font-weight: 700;
  text-decoration: none;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid ${t.borderStrong};
  background: ${t.panel2};

  &:hover {
    border-color: ${t.accentBorder};
  }
`;

export const TopBar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 18px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};
`;

export const BrandBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const BrandTitle = styled.h1`
  margin: 0;
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${t.text};
`;

export const BrandSub = styled.p`
  margin: 0;
  font-size: 0.82rem;
  color: ${t.muted};
`;

export const TopActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

export const GhostButton = styled.button`
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid ${t.borderStrong};
  background: transparent;
  color: ${t.muted};
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    color: ${t.text};
    border-color: ${t.accentBorder};
  }
`;

export const AccentButton = styled.button`
  flex-shrink: 0;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid ${paint.line(0.5)};
  background: ${paint.fill(0.16)};
  color: ${paint.ink};
  font: inherit;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;

  &:hover {
    border-color: ${paint.line(0.7)};
    background: ${paint.fill(0.22)};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 1000px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

export const KpiCard = styled.section`
  padding: 14px 16px;
  border-radius: ${t.radiusMd};
  border: 1px solid ${t.border};
  background: ${t.panel};
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

export const KpiLabel = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: ${t.muted};
`;

export const KpiValue = styled.span`
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: ${t.text};
  line-height: 1.1;
`;

export const KpiHint = styled.span`
  font-size: 0.78rem;
  color: ${t.mutedSoft};
`;

export const DashboardGrid = styled.div`
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 18px;
  align-items: start;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

export const Sidebar = styled.aside`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};
  position: sticky;
  top: 12px;
  height: calc((100dvh - 100px) * 0.95);
  max-height: calc((100dvh - 100px) * 0.95);
  overflow: hidden;
  box-sizing: border-box;

  @media (max-width: 960px) {
    position: static;
    height: auto;
    max-height: none;
  }
`;

export const StudentListScroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 2px;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    width: 0;
    height: 0;
    display: none;
  }

  @media (max-width: 960px) {
    flex: none;
    max-height: min(320px, 45vh);
  }
`;

export const FilterRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
`;

export const FilterChip = styled.button<{ $active: boolean }>`
  width: 100%;
  padding: 6px 8px;
  border-radius: 999px;
  border: 1px solid ${t.border};
  background: ${t.panel2};
  color: ${t.muted};
  font: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;

  ${({ $active }) =>
    $active &&
    css`
      border-color: ${paint.line(0.5)};
      background: ${paint.fill(0.16)};
      color: ${paint.ink};
    `}

  &:hover {
    border-color: ${t.borderStrong};
    color: ${t.text};
  }
`;

export const SidebarHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

export const SidebarTitle = styled.h2`
  margin: 0;
  font-size: 0.9rem;
  font-weight: 800;
  color: ${t.text};
`;

export const CountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  padding: 3px 8px;
  border-radius: 999px;
  background: ${t.successSoft};
  color: ${t.success};
  font-size: 0.75rem;
  font-weight: 800;
`;

export const SearchInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border-radius: ${t.radiusSm};
  border: 1px solid ${t.border};
  background: ${t.panel2};
  color: ${t.text};
  font: inherit;
  font-size: 0.85rem;

  &::placeholder {
    color: ${t.mutedSoft};
  }

  &:focus {
    outline: none;
    border-color: ${t.accentBorder};
  }
`;

export const StudentCardButton = styled.button<{ $selected: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  text-align: left;
  padding: 11px 12px;
  border-radius: ${t.radiusMd};
  border: 2px solid ${t.border};
  background: var(--admin-roster-row, ${t.panel2});
  color: inherit;
  font: inherit;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;

  ${({ $selected }) =>
    $selected &&
    css`
      border-color: ${paint.line(0.55)};
      background: ${paint.fill(0.14)};
      box-shadow: var(
        --admin-selection-shadow,
        0 0 0 1px rgba(96, 165, 250, 0.2),
        0 0 20px rgba(59, 130, 246, 0.28)
      );
    `}

  &:hover {
    border-color: ${t.borderStrong};
    background: ${paint.hover};
  }

  ${({ $selected }) =>
    $selected &&
    css`
      &:hover {
        border-color: ${paint.line(0.55)};
        background: ${paint.fill(0.14)};
      }
    `}
`;

export const StudentName = styled.span`
  width: 100%;
  font-weight: 800;
  font-size: 0.92rem;
  line-height: 1.3;
  color: ${t.text};
`;

export const PillRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  width: 100%;
`;

export const StatusChip = styled.span<{ $tone?: 'ok' | 'bad' | 'warn' | 'muted'; $ready?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;

  ${({ $ready }) =>
    $ready === true &&
    css`
      color: ${t.success};
      background: ${t.successSoft};
      border: 1px solid rgba(52, 211, 153, 0.35);
    `}

  ${({ $ready }) =>
    $ready === false &&
    css`
      color: ${t.danger};
      background: ${t.dangerSoft};
      border: 1px solid rgba(248, 113, 113, 0.35);
    `}

  ${({ $tone, $ready }) => {
    if ($ready !== undefined) return '';
    if ($tone === 'ok')
      return css`
        color: ${t.success};
        background: ${t.successSoft};
        border: 1px solid rgba(52, 211, 153, 0.35);
      `;
    if ($tone === 'bad')
      return css`
        color: ${t.danger};
        background: ${t.dangerSoft};
        border: 1px solid rgba(248, 113, 113, 0.35);
      `;
    if ($tone === 'warn')
      return css`
        color: ${t.warn};
        background: ${t.warnSoft};
        border: 1px solid rgba(251, 191, 36, 0.35);
      `;
    return css`
      color: ${t.muted};
      background: rgba(148, 163, 184, 0.12);
      border: 1px solid ${t.border};
    `;
  }}
`;

export const MeetingAlertPill = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 24px;
  border-radius: 999px;
  border: 1px solid rgba(251, 146, 60, 0.45);
  background: rgba(249, 115, 22, 0.18);
  color: rgba(254, 215, 170, 0.98);
`;

export const Avatar = styled.div<{ $tone?: string }>`
  width: 40px;
  height: 40px;
  border-radius: 14px;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.95rem;
  color: white;
  background: ${({ $tone }) => $tone ?? t.accent};
`;

export const MainPanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
`;

export const IdentityCard = styled.div`
  padding: 16px 18px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

export const IdentityTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const IdentityLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

export const IdentityTitle = styled.h2`
  margin: 0;
  font-size: 1.2rem;
  font-weight: 800;
`;

export const IdentitySub = styled.p`
  margin: 2px 0 0;
  font-size: 0.82rem;
  color: ${t.muted};
`;

export const IdentityNav = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
`;

export const IdentityNavButton = styled.button<{ $active: boolean }>`
  padding: 10px 8px;
  border-radius: ${t.radiusSm};
  border: 1px solid ${t.border};
  background: ${t.panel2};
  color: ${t.muted};
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  text-align: center;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;

  ${({ $active }) =>
    $active &&
    css`
      border-color: ${paint.line(0.5)};
      background: ${paint.fill(0.16)};
      color: ${paint.ink};
    `}

  &:hover {
    border-color: ${t.borderStrong};
    color: ${t.text};
  }
`;

export const DaySliderPanel = styled.div<{ $glass?: boolean }>`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 12px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};

  ${({ $glass }) =>
    $glass &&
    css`
      padding: 4px;
      border-radius: 999px;
      border-color: rgba(255, 255, 255, 0.12);
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0.03));
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 10px 20px rgba(0, 0, 0, 0.28);
    `}
`;

export const DaySliderRow = styled.div<{ $extendable?: boolean; $trio?: boolean }>`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
  width: 100%;

  ${({ $extendable }) =>
    $extendable &&
    css`
      display: flex;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scrollbar-width: none;
      -ms-overflow-style: none;
      padding-bottom: 2px;
      -webkit-overflow-scrolling: touch;
      scroll-snap-type: x proximity;

      &::-webkit-scrollbar {
        display: none;
      }
    `}

  @media (max-width: 560px) {
    display: flex;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
    -ms-overflow-style: none;
    padding-bottom: 2px;
    -webkit-overflow-scrolling: touch;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  ${({ $trio }) =>
    $trio &&
    css`
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 4px;
      overflow: visible;
      scroll-snap-type: none;

      @media (max-width: 560px) {
        display: grid;
        overflow: visible;
      }
    `}
`;

export const DayPill = styled.button<{
  $selected: boolean;
  $isToday: boolean;
  $extendable?: boolean;
  $glass?: boolean;
}>`
  width: 100%;
  min-width: 0;
  padding: 10px 6px;
  border-radius: 999px;
  border: 1px solid ${t.border};
  background: ${t.panel2};
  color: ${t.muted};
  font: inherit;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${({ $extendable }) =>
    $extendable &&
    css`
      flex: 0 0 auto;
      width: auto;
      min-width: 86px;
      padding: 10px 12px;
      scroll-snap-align: center;
    `}

  @media (max-width: 560px) {
    flex: 0 0 auto;
    width: auto;
    min-width: 76px;
    padding: 10px 12px;
  }

  ${({ $isToday, $selected }) =>
    $isToday &&
    !$selected &&
    css`
      border-color: ${t.borderStrong};
      color: ${t.text};
    `}

  ${({ $selected }) =>
    $selected &&
    css`
      border-color: ${paint.line(0.55)};
      background: ${paint.fill(0.16)};
      color: ${t.text};
      box-shadow: var(--admin-selection-shadow, 0 0 0 1px rgba(96, 165, 250, 0.18));
    `}

  ${({ $glass, $selected }) =>
    $glass &&
    $selected &&
    css`
      border-color: rgba(255, 255, 255, 0.22);
      background:
        radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.28), rgba(255, 255, 255, 0) 62%),
        linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.06));
      color: #f4f7fb;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 4px 10px rgba(0, 0, 0, 0.28);
      backdrop-filter: blur(8px) saturate(1.2);
      font-weight: 600;
    `}

  ${({ $glass, $selected }) =>
    $glass &&
    !$selected &&
    css`
      border-color: transparent;
      background: transparent;
      font-weight: 500;
    `}
`;

export function PreviewDaySlider({
  days,
  selectedIndex,
  onSelect,
  todayIndex = 1,
  extendable = false,
  appearance = 'default',
  trio = false,
  onNearStart,
  onNearEnd,
}: {
  days: Date[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  todayIndex?: number;
  extendable?: boolean;
  appearance?: 'default' | 'glass';
  /** Student: previous, selected, next. Selected stays in the middle. */
  trio?: boolean;
  onNearStart?: () => void;
  onNearEnd?: () => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const edgeLockRef = useRef(false);

  useEffect(() => {
    if (!trio || edgeLockRef.current) return;
    if (selectedIndex <= 1 && onNearStart) {
      edgeLockRef.current = true;
      onNearStart();
      window.setTimeout(() => {
        edgeLockRef.current = false;
      }, 400);
    } else if (selectedIndex >= days.length - 2 && onNearEnd) {
      edgeLockRef.current = true;
      onNearEnd();
      window.setTimeout(() => {
        edgeLockRef.current = false;
      }, 400);
    }
  }, [trio, selectedIndex, days.length, onNearStart, onNearEnd]);

  useEffect(() => {
    if (trio) return;
    const row = rowRef.current;
    if (!row) return;
    const selected = row.children[selectedIndex] as HTMLElement | undefined;
    if (!selected) return;
    selected.scrollIntoView({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [selectedIndex, days.length, extendable, trio]);

  useEffect(() => {
    if (!extendable) return;
    const row = rowRef.current;
    if (!row || (!onNearStart && !onNearEnd)) return;

    const onScroll = () => {
      if (edgeLockRef.current) return;
      const nearStart = row.scrollLeft <= 48;
      const nearEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 48;
      if (nearStart && onNearStart) {
        edgeLockRef.current = true;
        onNearStart();
        window.setTimeout(() => {
          edgeLockRef.current = false;
        }, 400);
      } else if (nearEnd && onNearEnd) {
        edgeLockRef.current = true;
        onNearEnd();
        window.setTimeout(() => {
          edgeLockRef.current = false;
        }, 400);
      }
    };

    row.addEventListener('scroll', onScroll, { passive: true });
    return () => row.removeEventListener('scroll', onScroll);
  }, [extendable, onNearStart, onNearEnd, days.length]);

  const indexes = trio
    ? [selectedIndex - 1, selectedIndex, selectedIndex + 1]
    : days.map((_, index) => index);

  return (
    <DaySliderPanel $glass={appearance === 'glass'}>
      <DaySliderRow ref={rowRef} $extendable={extendable && !trio} $trio={trio}>
        {indexes.map((index) => {
          const day = days[index];
          if (!day) return <span key={`empty-${index}`} />;
          return (
          <DayPill
            key={toDateKey(day)}
            type="button"
            $selected={index === selectedIndex}
            $isToday={index === todayIndex}
            $extendable={extendable && !trio}
            $glass={appearance === 'glass'}
            onClick={() => onSelect(index)}
          >
            {formatDayPill(day)}
          </DayPill>
          );
        })}
      </DaySliderRow>
    </DaySliderPanel>
  );
}

export const SectionPillRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 4px;
  border-radius: 16px;
  border: 0;
  background: var(--stu-track, ${t.panel});
`;

export const SectionPill = styled.button<{ $active: boolean }>`
  width: 100%;
  padding: 14px 16px;
  border-radius: ${t.radiusMd};
  border: 1px solid var(--stu-pill-line, ${t.border});
  background: var(--stu-pill, ${t.panel2});
  color: ${t.muted};
  font: inherit;
  font-size: 0.95rem;
  font-weight: 800;
  cursor: pointer;
  text-align: center;
  transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;

  ${({ $active }) =>
    $active &&
    css`
      border-color: var(--stu-seg-line, ${paint.line(0.55)});
      background: var(--stu-seg-on, ${paint.fill(0.16)});
      color: var(--stu-on-blue, ${t.text});
      box-shadow: var(--stu-seg-shadow, var(--admin-selection-shadow, 0 0 0 1px rgba(96, 165, 250, 0.18)));
    `}

  &:hover {
    border-color: ${t.borderStrong};
    color: ${t.text};
  }
`;

export const ContentCard = styled.section`
  width: 100%;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 16px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-x: clip;
`;

export const SectionStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
`;

export const NestedCard = styled.section`
  padding: 16px;
  border-radius: ${t.radiusLg};
  border: 1px solid ${t.border};
  background: ${t.panel};
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`;

export const ContentTitle = styled.h3`
  margin: 0;
  font-size: 1rem;
  font-weight: 800;
  color: ${t.text};
`;

export const ContentSub = styled.p`
  margin: 0;
  font-size: 0.82rem;
  color: ${t.muted};
`;

export const EmptyState = styled.div`
  padding: 28px 16px;
  text-align: center;
  color: ${t.muted};
  border-radius: ${t.radiusMd};
  border: 1px dashed ${t.borderStrong};
  background: ${t.panel2};
  font-size: 0.9rem;
`;

export const PlaceholderGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  @media (max-width: 700px) {
    grid-template-columns: 1fr;
  }
`;

export const PlaceholderTile = styled.div`
  padding: 14px;
  border-radius: ${t.radiusMd};
  border: 1px solid ${t.border};
  background: ${t.panel2};
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const ProgressTrack = styled.div`
  height: 8px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.18);
  overflow: hidden;
`;

export const ProgressFill = styled.div<{ $pct: number; $color?: string }>`
  height: 100%;
  width: ${({ $pct }) => `${Math.max(0, Math.min(100, $pct))}%`};
  border-radius: 999px;
  background: ${({ $color }) => $color ?? t.accent};
`;

export const MutedNote = styled.p`
  margin: 0;
  font-size: 0.78rem;
  color: ${t.mutedSoft};
`;

export const ErrorText = styled.p`
  margin: 0;
  color: ${t.danger};
  font-size: 0.88rem;
`;

export const LoadingText = styled.p`
  margin: 0;
  color: ${t.muted};
`;
