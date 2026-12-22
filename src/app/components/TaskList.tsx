import styled from 'styled-components';
import { Check, Circle, AlignLeft, Triangle, Zap, type LucideIcon } from 'lucide-react';
import type { StudentTask } from '../types';
import { preview as t } from '../preview/adminPreviewTheme';
import { TaskDurationPill } from './TaskDurationPill';

export type TaskListAccent = 'blue' | 'orange';

type TaskListProps = {
  tasks: StudentTask[];
  onToggle?: (taskId: string) => void;
  readOnly?: boolean;
  /** Public /ogrenciler defaults to blue; admin/student app stays blue. */
  accent?: TaskListAccent;
  /** Logged-in student görevler. Leaves the public and detail lists unchanged. */
  variant?: 'default' | 'glass';
};

type MarkProps = {
  size?: number;
  color?: string;
  strokeWidth?: number;
};

function StrokeMark({
  size = 20,
  color = 'currentColor',
  strokeWidth = 1.7,
  paths,
  ellipse,
}: MarkProps & {
  paths: string[];
  ellipse?: { cx: number; cy: number; rx: number; ry: number; rotate: number };
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ellipse ? (
        <ellipse
          cx={ellipse.cx}
          cy={ellipse.cy}
          rx={ellipse.rx}
          ry={ellipse.ry}
          transform={`rotate(${ellipse.rotate} ${ellipse.cx} ${ellipse.cy})`}
        />
      ) : null}
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

function MathMark(props: MarkProps) {
  return <StrokeMark {...props} paths={['M5 16l4.5-8h9', 'M14 12h5M16.5 9.5v5']} />;
}

function FlaskMark(props: MarkProps) {
  return (
    <StrokeMark
      {...props}
      paths={['M9 3h6M10 3v6.2L6.8 18.2A2.2 2.2 0 0 0 8.8 21h6.4a2.2 2.2 0 0 0 2-2.8L14 9.2V3', 'M8.2 15h7.6']}
    />
  );
}

function GermMark(props: MarkProps) {
  return (
    <StrokeMark
      {...props}
      ellipse={{ cx: 12, cy: 12, rx: 6.2, ry: 3.6, rotate: -28 }}
      paths={['M7.2 7.2L5 5M16.8 16.8L19 19M8.2 16.4L6.2 19M15.6 7.6L18 5.4']}
    />
  );
}

function subjectOf(label: string): { color: string; Icon: LucideIcon | typeof MathMark } {
  const text = label.toLocaleLowerCase('tr-TR');
  if (
    text.includes('geometri') ||
    text.includes('üçgen') ||
    text.includes('ucgen') ||
    text.includes('geo')
  ) {
    return { color: '#C4B5FD', Icon: Triangle };
  }
  if (text.includes('kimya')) {
    return { color: '#F87171', Icon: FlaskMark };
  }
  if (text.includes('biyo') || text.includes('biyoloji')) {
    return { color: '#34D399', Icon: GermMark };
  }
  if (text.includes('fizik')) {
    return { color: '#5EEAD4', Icon: Zap };
  }
  if (
    text.includes('paragraf') ||
    text.includes('türkçe') ||
    text.includes('turkce') ||
    text.includes('dil bilgisi') ||
    text.includes('dilbilgisi')
  ) {
    return { color: '#F6C453', Icon: AlignLeft };
  }
  if (text.includes('ayt mat')) {
    return { color: '#F87171', Icon: MathMark };
  }
  if (
    text.includes('tyt mat') ||
    text.includes('sayılar') ||
    text.includes('sayilar') ||
    text.includes('problemler') ||
    text.includes('problem')
  ) {
    return { color: '#7CB3FF', Icon: MathMark };
  }
  return { color: '#9AADC4', Icon: Circle };
}

const accents = {
  blue: {
    rowBorder: t.border,
    rowBg: t.panel2,
    rowHoverBorder: t.borderStrong,
    rowHoverBg: 'rgba(30, 41, 59, 0.92)',
    checkBorder: 'rgba(96, 165, 250, 0.7)',
    checkBg: 'rgba(59, 130, 246, 0.28)',
    checkIdleBorder: t.borderStrong,
    checkIdleBg: 'rgba(15, 23, 42, 0.5)',
    label: t.text,
    labelMuted: t.mutedSoft,
    badgeBorder: t.border,
    badgeBg: 'rgba(15, 23, 42, 0.45)',
    badgeColor: t.muted,
    empty: t.muted,
  },
  orange: {
    rowBorder: 'rgba(255, 138, 101, 0.35)',
    rowBg: 'rgba(255, 255, 255, 0.08)',
    rowHoverBorder: 'rgba(255, 138, 101, 0.55)',
    rowHoverBg: 'rgba(255, 138, 101, 0.12)',
    checkBorder: 'rgba(255, 171, 145, 0.85)',
    checkBg: 'rgba(244, 81, 30, 0.35)',
    checkIdleBorder: 'rgba(255, 171, 145, 0.45)',
    checkIdleBg: 'rgba(191, 54, 12, 0.28)',
    label: 'rgba(255, 255, 255, 0.92)',
    labelMuted: 'rgba(255, 204, 188, 0.65)',
    badgeBorder: 'rgba(255, 255, 255, 0.22)',
    badgeBg: 'rgba(255, 255, 255, 0.1)',
    badgeColor: 'rgba(255, 204, 188, 0.9)',
    empty: 'rgba(255, 255, 255, 0.55)',
  },
} as const;

const TaskStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const TaskRow = styled.label<{
  $completed: boolean;
  $readOnly?: boolean;
  $accent: TaskListAccent;
}>`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: ${t.radiusMd};
  border: 1px solid ${({ $accent }) => accents[$accent].rowBorder};
  background: ${({ $accent }) => accents[$accent].rowBg};
  cursor: ${({ $readOnly }) => ($readOnly ? 'default' : 'pointer')};
  opacity: ${({ $completed }) => ($completed ? 0.72 : 1)};
  transition: border-color 0.15s ease, background 0.15s ease;

  ${({ $readOnly, $accent }) =>
    !$readOnly &&
    `
    &:hover {
      border-color: ${accents[$accent].rowHoverBorder};
      background: ${accents[$accent].rowHoverBg};
    }
  `}
`;

const HiddenCheckbox = styled.input`
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
`;

const CheckboxVisual = styled.span<{ $checked: boolean; $accent: TaskListAccent }>`
  width: 22px;
  height: 22px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid
    ${({ $checked, $accent }) =>
      $checked ? accents[$accent].checkBorder : accents[$accent].checkIdleBorder};
  background: ${({ $checked, $accent }) =>
    $checked ? accents[$accent].checkBg : accents[$accent].checkIdleBg};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ $accent }) => accents[$accent].label};
`;

const TaskLabel = styled.span<{ $completed: boolean; $accent: TaskListAccent }>`
  flex: 1;
  min-width: 0;
  font-size: 0.94rem;
  line-height: 1.4;
  color: ${({ $completed, $accent }) =>
    $completed ? accents[$accent].labelMuted : accents[$accent].label};
  text-decoration: ${({ $completed }) => ($completed ? 'line-through' : 'none')};
`;

const TopicLinkBadge = styled.span<{ $accent: TaskListAccent }>`
  flex-shrink: 0;
  padding: 4px 8px;
  border-radius: 999px;
  border: 1px solid ${({ $accent }) => accents[$accent].badgeBorder};
  background: ${({ $accent }) => accents[$accent].badgeBg};
  color: ${({ $accent }) => accents[$accent].badgeColor};
  font-size: 0.72rem;
  font-weight: 700;
`;

const EmptyState = styled.p<{ $accent: TaskListAccent }>`
  margin: 0;
  padding: 12px 4px;
  font-size: 0.9rem;
  color: ${({ $accent }) => accents[$accent].empty};
`;

const GlassStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const GlassRow = styled.label<{ $readOnly?: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 58px;
  padding: 11px 12px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.055), rgba(255, 255, 255, 0.02));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 10px 22px rgba(0, 0, 0, 0.28);
  cursor: ${({ $readOnly }) => ($readOnly ? 'default' : 'pointer')};
`;

const GlassCircle = styled.span<{ $on: boolean; $color: string }>`
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border-radius: 50%;
  border: 1.5px solid ${({ $on, $color }) => ($on ? $color : 'rgba(255,255,255,0.42)')};
  background: ${({ $on, $color }) => ($on ? $color : 'transparent')};
  color: #102033;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${({ $on, $color }) =>
    $on ? `0 4px 10px color-mix(in srgb, ${$color} 40%, transparent)` : 'none'};
`;

const GlassName = styled.span<{ $done: boolean }>`
  flex: 1;
  min-width: 0;
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.35;
  letter-spacing: -0.01em;
  color: ${({ $done }) => ($done ? '#C5D0DC' : '#F4F7FB')};
  text-decoration: ${({ $done }) => ($done ? 'line-through' : 'none')};
`;

const GlassPill = styled.span`
  margin-left: auto;
  flex-shrink: 0;
  padding: 5px 9px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.07);
  color: #c5d0dc;
  font-size: 0.75rem;
  font-weight: 600;
`;

export function TaskList({
  tasks,
  onToggle,
  readOnly = false,
  accent = 'blue',
  variant = 'default',
}: TaskListProps) {
  if (variant === 'glass') {
    if (tasks.length === 0) {
      return <EmptyState $accent={accent}>Bu gün için görev yok.</EmptyState>;
    }
    return (
      <GlassStack>
        {tasks.map((task) => {
          const subject = subjectOf(task.label);
          const SubjectIcon = subject.Icon;
          return (
            <GlassRow key={task.id} $readOnly={readOnly}>
              <HiddenCheckbox
                type="checkbox"
                checked={task.completed}
                readOnly={readOnly}
                disabled={readOnly}
                onChange={() => {
                  if (!readOnly && onToggle) onToggle(task.id);
                }}
              />
              <GlassCircle $on={task.completed} $color={subject.color}>
                {task.completed ? <Check size={14} strokeWidth={3} /> : null}
              </GlassCircle>
              <SubjectIcon size={20} color={subject.color} strokeWidth={1.8} />
              <GlassName $done={task.completed}>{task.label}</GlassName>
              {task.durationLabel ? <GlassPill>{task.durationLabel}</GlassPill> : null}
            </GlassRow>
          );
        })}
      </GlassStack>
    );
  }

  if (tasks.length === 0) {
    return <EmptyState $accent={accent}>Bu gün için görev yok.</EmptyState>;
  }

  return (
    <TaskStack>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          $completed={task.completed}
          $readOnly={readOnly}
          $accent={accent}
        >
          <HiddenCheckbox
            type="checkbox"
            checked={task.completed}
            readOnly={readOnly}
            disabled={readOnly}
            onChange={() => {
              if (!readOnly && onToggle) onToggle(task.id);
            }}
          />
          <CheckboxVisual $checked={task.completed} $accent={accent}>
            {task.completed ? <Check size={14} strokeWidth={3} /> : null}
          </CheckboxVisual>
          <TaskLabel $completed={task.completed} $accent={accent}>
            {task.label}
          </TaskLabel>
          {(task.topicLinks?.length ?? 0) > 0 ? (
            <TopicLinkBadge $accent={accent}>{task.topicLinks!.length} konu</TopicLinkBadge>
          ) : null}
          {task.durationLabel ? (
            <TaskDurationPill $muted={task.completed} $accent={accent}>
              {task.durationLabel}
            </TaskDurationPill>
          ) : null}
        </TaskRow>
      ))}
    </TaskStack>
  );
}
