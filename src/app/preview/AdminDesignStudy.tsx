import { useMatch } from 'react-router-dom';
import { createGlobalStyle, css } from 'styled-components';
import {
  Avatar,
  ContentCard,
  ContentTitle,
  DashboardGrid,
  DayPill,
  DaySliderPanel,
  FilterChip,
  IdentityCard,
  IdentityTitle,
  MainPanel,
  NestedCard,
  PreviewBody,
  PreviewFrame,
  PreviewShell,
  PreviewTopBar,
  SectionPill,
  Sidebar,
  SidebarTitle,
  StatusChip,
  StudentCardButton,
  StudentListScroll,
  StudentName,
  TopBarButton,
  TopBarTitle,
} from './AdminPreviewUi';
import { obsidianUpgrades } from './obsidianUpgrades';

type BaseStudy = 'obsidian' | 'satin';
type Upgrade = keyof typeof obsidianUpgrades;
type Study = BaseStudy | Upgrade;

const isUpgrade = (value: unknown): value is Upgrade => value === 'prism' || value === 'relay';

const palettes = {
  obsidian: css`
    --admin-canvas: #080808;
    --admin-panel: #111111;
    --admin-surface: #181818;
    --admin-surface-hover: #222222;
    --admin-well-rgb: 7, 7, 7;
    --admin-text: #f0f0ef;
    --admin-muted: #b0b0af;
    --admin-subtle: #929290;
    --admin-line: #2a2a2a;
    --admin-line-strong: #3c3c3c;
    --admin-accent: #dededb;
    --admin-selection: #242424;
    --admin-selection-line: #636362;
    --admin-control-rgb: 189, 189, 185;
    --admin-control-line-rgb: 138, 138, 135;
    --admin-control-ink: #e6e6e3;
    --admin-primary-fill: #e8e8e5;
    --admin-primary-hover: #fff;
    --admin-primary-ink: #161616;
    --admin-brand-fill: #333332;
    --admin-radius-lg: 12px;
    --admin-radius-md: 8px;
    --admin-radius-sm: 7px;
    --admin-button-radius: 7px;
    --admin-font: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --admin-display: var(--admin-font);
    --admin-face: var(--admin-panel);
    --admin-depth: 0 8px 18px rgba(0, 0, 0, 0.19);
    --admin-selection-shadow: inset 2px 0 #b5b5b0;
    --admin-task-row: #151515;
    --admin-roster-row: #141414;
    --admin-duration-bg: transparent;
    --admin-duration-ink: #b5b5b2;
    --admin-note-edge: 2px solid #686863;
    --admin-space: 16px;
    --admin-roster-width: 248px;
    --admin-inbox-width: 310px;
    --admin-heading-weight: 650;
  `,
  satin: css`
    --admin-canvas: #0c0b0a;
    --admin-panel: #161513;
    --admin-surface: #201e1b;
    --admin-surface-hover: #292620;
    --admin-well-rgb: 11, 10, 9;
    --admin-text: #f6f1e9;
    --admin-muted: #bbb3a8;
    --admin-subtle: #a1988b;
    --admin-line: #332e29;
    --admin-line-strong: #4a4239;
    --admin-accent: #e0c49d;
    --admin-selection: #322920;
    --admin-selection-line: #826b50;
    --admin-control-rgb: 203, 165, 114;
    --admin-control-line-rgb: 168, 138, 100;
    --admin-control-ink: #f0d7b6;
    --admin-primary-fill: #e6c9a4;
    --admin-primary-hover: #f7ddb9;
    --admin-primary-ink: #241a10;
    --admin-brand-fill: linear-gradient(160deg, #674e35, #493520);
    --admin-radius-lg: 20px;
    --admin-radius-md: 12px;
    --admin-radius-sm: 9px;
    --admin-button-radius: 999px;
    --admin-font: "Avenir Next", Avenir, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --admin-display: var(--admin-font);
    --admin-face: linear-gradient(165deg, #1d1b18 0%, #161513 48%, #141311 100%);
    --admin-depth: inset 0 1px rgba(255, 242, 219, 0.05), 0 14px 36px rgba(0, 0, 0, 0.34);
    --admin-selection-shadow: inset 0 1px rgba(245, 215, 174, 0.16);
    --admin-task-row: linear-gradient(180deg, #211e1a, #1a1815);
    --admin-roster-row: #191714;
    --admin-duration-bg: transparent;
    --admin-duration-ink: #c9b394;
    --admin-note-edge: 2px solid #aa8055;
    --admin-space: 20px;
    --admin-roster-width: 272px;
    --admin-inbox-width: 326px;
    --admin-heading-weight: 600;
  `,
} satisfies Record<BaseStudy, ReturnType<typeof css>>;

const StudyStyle = createGlobalStyle<{ $study: Study }>`
  body {
    ${({ $study }) => isUpgrade($study)
      ? css`${palettes.obsidian} ${obsidianUpgrades[$study].tokens}`
      : palettes[$study]}
    --admin-exam: var(--admin-task-row);
    --admin-action-hover: var(--admin-surface-hover);
    --admin-unread-fill: #462719;
    --admin-unread-hover: #583220;
    --admin-unread-ink: #ffddc6;
    --admin-unread-shadow: none;
    /* Also inherits into the chat portal while an admin route is open. */
    --admin-frame-padding: 0px;
    --admin-gutter: clamp(24px, 3vw, 56px);
    --preview-frame-left: var(--admin-gutter);
    --preview-frame-max: min(1640px, calc(100% - 2 * var(--admin-gutter)));
    color-scheme: dark;
  }

  body ${PreviewShell} {
    background: ${({ $study }) => $study === 'satin'
      ? 'radial-gradient(ellipse at 60% 0%, #1c1711, transparent 680px), var(--admin-canvas)'
      : 'var(--admin-wallpaper, var(--admin-canvas))'};
  }

  body ${PreviewTopBar} {
    padding-inline: var(--admin-gutter);
    background: var(--admin-face);
    box-shadow: var(--admin-depth);
  }

  body ${TopBarTitle} {
    font: var(--admin-heading-weight) 1.17rem/1.2 var(--admin-display);
    letter-spacing: -0.035em;
  }

  body ${TopBarButton}, body ${FilterChip}, body ${DayPill} {
    border-radius: var(--admin-button-radius);
    font-weight: 600;
  }

  body ${PreviewBody} {
    --preview-frame-left: var(--admin-gutter);
    --preview-frame-max: min(1640px, calc(100% - 2 * var(--admin-gutter)));
  }

  @media (min-width: 1320px) {
    /* Only reserve the right gutter when the existing day-note rail is present. */
    body ${PreviewBody}:has(> aside) {
      --admin-note-width: clamp(240px, 17vw, 292px);
      --preview-frame-max: min(1640px, calc(100% - 2 * var(--admin-gutter) - var(--admin-note-width) - var(--admin-space)));
    }

    body ${PreviewBody} > aside {
      position: absolute;
      top: var(--day-note-top);
      left: calc(var(--preview-frame-left) + var(--preview-frame-max) + var(--admin-space));
      width: var(--admin-note-width);
      margin: 0;
      padding: 0;
    }
  }

  body ${PreviewFrame} {
    padding-inline: var(--admin-frame-padding);
    padding-top: var(--admin-space);
  }

  @media (min-width: 961px) {
    body ${DashboardGrid} {
      grid-template-columns: var(--admin-roster-width) minmax(0, 1fr);
      gap: var(--admin-space);
    }
  }

  body ${MainPanel} { gap: var(--admin-space); }

  body ${Sidebar}, body ${IdentityCard}, body ${ContentCard},
  body ${NestedCard}, body ${DaySliderPanel} {
    background: var(--admin-face);
    box-shadow: var(--admin-depth);
  }

  body ${IdentityCard} { padding: 18px 20px 14px; }

  body ${IdentityTitle} {
    font: var(--admin-heading-weight) clamp(1.3rem, 1.7vw, 1.85rem)/1.15 var(--admin-display);
    letter-spacing: -0.038em;
  }

  body ${IdentityCard} ${Avatar} {
    color: var(--admin-control-ink);
    background: var(--admin-selection);
    border: 1px solid var(--admin-line-strong);
  }

  body ${SidebarTitle} {
    font-size: .73rem;
    font-weight: 700;
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--admin-muted);
  }

  body ${ContentTitle} {
    font-weight: var(--admin-heading-weight);
    letter-spacing: -.018em;
  }

  body ${StudentListScroll} { gap: 5px; }
  body ${StudentCardButton} {
    border-width: 1px;
    background-clip: padding-box;
  }

  body ${StudentName} { font-weight: 650; }
  body ${StatusChip} { font-weight: 600; }
  body ${SectionPill} { padding-block: 11px; font-weight: 650; }

  body ${PreviewShell} :is(button, a, input, select, textarea):focus-visible {
    outline: 2px solid var(--admin-accent);
    outline-offset: 2px;
  }

  body ${PreviewShell} { font-variant-numeric: tabular-nums; }

  @media (max-width: 768px) {
    body {
      --admin-gutter: 14px;
      --admin-space: 14px;
    }
  }

  ${({ $study }) => isUpgrade($study) && obsidianUpgrades[$study].styles}
`;

const study: unknown = import.meta.env.DEV ? import.meta.env.VITE_ADMIN_STUDY : 'prism';

/** Prism in production; development keeps the explicit comparison presets. */
export function AdminDesignStudy() {
  const isAdminRoute = useMatch('/app/admin/*');
  const isLoginRoute = useMatch({ path: '/app', end: true });
  if (
    (!isAdminRoute && !isLoginRoute) ||
    (study !== 'obsidian' && study !== 'satin' && !isUpgrade(study))
  ) {
    return null;
  }
  return <StudyStyle $study={study} />;
}
