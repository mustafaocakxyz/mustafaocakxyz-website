import { css } from 'styled-components';
import prismWallpaper from './obsidian-prism.svg';
import {
  Avatar,
  ContentCard,
  ContentTitle,
  CountBadge,
  DayPill,
  DaySliderPanel,
  IdentityCard,
  IdentityNav,
  IdentityNavButton,
  IdentityTitle,
  NestedCard,
  PreviewFrame,
  PreviewTopBar,
  SectionPill,
  SectionPillRow,
  Sidebar,
  SidebarHead,
  StatusChip,
  TopBarTitle,
} from './AdminPreviewUi';

export const obsidianUpgrades = {
  prism: {
    tokens: css`
      --admin-canvas: #080809;
      --admin-wallpaper:
        linear-gradient(180deg, transparent 160px, #080809 940px),
        url("${prismWallpaper}") top right / max(1380px, 100vw) auto no-repeat,
        var(--admin-canvas);
      --admin-panel: #18181b;
      --admin-surface: #202023;
      --admin-surface-hover: #313136;
      --admin-well-rgb: 12, 12, 14;
      --admin-line: rgba(235, 235, 244, .13);
      --admin-line-strong: rgba(235, 235, 244, .24);
      --admin-muted: #b6b5bd;
      --admin-subtle: #a4a3ac;
      --admin-accent: #eeeef6;
      --admin-selection: #35353d;
      --admin-selection-line: #777783;
      --admin-control-rgb: 217, 215, 230;
      --admin-control-line-rgb: 168, 167, 184;
      --admin-control-ink: #f0eff7;
      --admin-primary-fill: linear-gradient(180deg, #fcfcff, #ceced9);
      --admin-primary-hover: #fafaff;
      --admin-primary-ink: #141418;
      --admin-brand-fill: linear-gradient(165deg, #54545e, #29292e);
      --admin-radius-lg: 22px;
      --admin-radius-md: 13px;
      --admin-radius-sm: 10px;
      --admin-button-radius: 999px;
      --admin-font: "Avenir Next", Avenir, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --admin-face: linear-gradient(160deg, rgba(41, 41, 47, .77), rgba(20, 20, 23, .91) 54%, rgba(15, 15, 17, .93));
      --admin-depth: inset 0 1px rgba(255, 255, 255, .09), 0 16px 38px rgba(0, 0, 0, .45);
      --admin-selection-shadow: inset 0 1px rgba(255, 255, 255, .19), 0 4px 13px rgba(0, 0, 0, .28);
      --admin-task-row: linear-gradient(180deg, #262629, #1d1d20);
      --admin-roster-row: rgba(222, 222, 235, .035);
      --admin-note-edge: 2px solid #7d7b8b;
      --admin-space: 18px;
      --admin-roster-width: 258px;
      --admin-inbox-width: 320px;
      --admin-heading-weight: 600;
    `,
    styles: css`
      body ${PreviewTopBar} {
        width: calc(100% - 2 * var(--admin-gutter));
        margin: 14px auto 0;
        padding-inline: clamp(14px, 2vw, 32px);
        border: 1px solid var(--admin-line);
        border-radius: 18px;
        background: linear-gradient(180deg, rgba(59, 59, 66, .72), rgba(21, 21, 24, .93));
      }

      body ${PreviewTopBar},
      body ${Sidebar}, body ${IdentityCard}, body ${ContentCard},
      body ${NestedCard}, body ${DaySliderPanel} {
        -webkit-backdrop-filter: blur(18px);
        backdrop-filter: blur(18px);
      }

      body ${IdentityCard} {
        padding: 23px 24px 16px;
        gap: 18px;
        border-top-color: rgba(240, 240, 255, .26);
        background:
          linear-gradient(90deg, rgba(21, 21, 25, .92) 0%, rgba(23, 23, 27, .73) 45%, rgba(19, 19, 22, .08) 100%),
          url("${prismWallpaper}") right 22% / 710px auto no-repeat,
          var(--admin-face);
      }

      body ${IdentityTitle} {
        font-size: clamp(1.48rem, 2.45vw, 2.5rem);
        letter-spacing: -.052em;
      }

      body ${IdentityCard} ${Avatar} {
        background: linear-gradient(150deg, #505057, #222226 78%);
        box-shadow: inset 0 1px rgba(255, 255, 255, .2), 0 8px 18px #0006;
      }

      body ${IdentityNav}, body ${SectionPillRow} {
        padding: 4px;
        border: 1px solid var(--admin-line);
        background: rgba(8, 8, 10, .45);
        border-radius: var(--admin-radius-md);
      }

      body ${DayPill} { padding-block: 9px; }
      body ${ContentTitle} { font-size: 1.08rem; }

      body [data-prism-login] {
        border-top-color: rgba(240, 240, 255, .26);
        background:
          linear-gradient(165deg, rgba(34, 34, 39, .82), rgba(16, 16, 18, .9)),
          var(--admin-face);
      }

      body [data-prism-login] button {
        border-color: transparent;
        background: var(--admin-primary-fill);
        color: var(--admin-primary-ink);
        font-weight: 650;
      }

      body [data-prism-login] button:hover:not(:disabled) {
        border-color: transparent;
        background: var(--admin-primary-hover);
        color: var(--admin-primary-ink);
      }

      @media (max-width: 768px) {
        body ${IdentityCard} {
          padding: 17px 14px 12px;
          background: var(--admin-face);
        }
      }
    `,
  },
  relay: {
    tokens: css`
      --admin-canvas: #080a0a;
      --admin-wallpaper:
        linear-gradient(180deg, transparent 4rem, #080a0a 40rem),
        radial-gradient(ellipse at 86% 0%, #142520, transparent 42%),
        repeating-linear-gradient(90deg, #a4d5bb0b 0 1px, transparent 1px 48px),
        repeating-linear-gradient(0deg, #a4d5bb0b 0 1px, transparent 1px 48px),
        var(--admin-canvas);
      --admin-panel: #101413;
      --admin-surface: #181e1c;
      --admin-surface-hover: #222b27;
      --admin-well-rgb: 7, 10, 9;
      --admin-text: #f1f5f3;
      --admin-muted: #adbcb4;
      --admin-subtle: #9baa9f;
      --admin-line: #29332e;
      --admin-line-strong: #3a4b42;
      --admin-accent: #a4eac5;
      --admin-selection: #21362c;
      --admin-selection-line: #537b66;
      --admin-control-rgb: 124, 219, 169;
      --admin-control-line-rgb: 115, 177, 142;
      --admin-control-ink: #c9efda;
      --admin-primary-fill: #a4eac5;
      --admin-primary-hover: #c4f6db;
      --admin-primary-ink: #0e2018;
      --admin-brand-fill: linear-gradient(155deg, #38604b, #23382e);
      --admin-radius-lg: 14px;
      --admin-radius-md: 8px;
      --admin-radius-sm: 7px;
      --admin-button-radius: 7px;
      --admin-face: linear-gradient(165deg, #151b18, #101312 68%);
      --admin-depth: inset 0 1px rgba(216, 249, 229, .035), 0 12px 30px #0005;
      --admin-selection-shadow: inset 2px 0 #92ddba;
      --admin-task-row: #161a18;
      --admin-roster-row: #131816;
      --admin-duration-ink: #bacac0;
      --admin-note-edge: 2px solid #679b82;
      --admin-space: 17px;
      --admin-roster-width: 248px;
      --admin-inbox-width: 316px;
      --admin-heading-weight: 670;
      --admin-mono: ui-monospace, "SF Mono", Consolas, monospace;
    `,
    styles: css`
      body ${PreviewTopBar} {
        background: linear-gradient(90deg, #111714, #111513 58%, #131b17);
        border-bottom-color: #3a5045;
        min-height: 66px;
      }

      body ${TopBarTitle} {
        display: inline-flex;
        align-items: center;
        gap: 10px;
      }

      body ${TopBarTitle}::before {
        content: "";
        inline-size: 11px;
        block-size: 11px;
        flex: 0 0 11px;
        background: linear-gradient(-48deg, #a4eac5 0 38%, transparent 38% 58%, #a4eac5 58%);
        filter: drop-shadow(0 0 5px #8ee9b857);
      }

      body ${PreviewFrame} {
        padding-top: calc(var(--admin-space) + 6px);
      }

      body ${IdentityCard} {
        padding: 22px 24px 12px;
        gap: 18px;
        border-top-color: #537b66;
        background:
          linear-gradient(90deg, #121715 26%, #131a16d9 62%, #1a2c2266),
          radial-gradient(ellipse at 90% 10%, #355644, transparent 60%),
          repeating-linear-gradient(135deg, #a4eac521 0 1px, transparent 1px 14px),
          #121715;
      }

      body ${IdentityTitle} {
        font-size: clamp(1.35rem, 2.1vw, 2.1rem);
        letter-spacing: -.05em;
      }

      body ${IdentityCard} ${Avatar} {
        border-color: #537b66;
        box-shadow: inset 0 1px #b1e6c729, 0 0 20px #60977620;
      }

      body ${IdentityNav} {
        gap: 6px;
        padding-top: 9px;
        border-top: 1px solid #c5f8dc20;
      }

      body ${IdentityNavButton}, body ${SectionPill} {
        text-align: left;
        padding-inline: 12px;
      }

      body ${SidebarHead} {
        padding-bottom: 8px;
        border-bottom: 1px solid var(--admin-line);
      }

      body ${DayPill}, body ${CountBadge}, body ${StatusChip} {
        font-family: var(--admin-mono);
      }

      body ${StatusChip} {
        border-radius: 5px;
        letter-spacing: -.035em;
      }

      @media (max-width: 768px) {
        body ${IdentityCard} { padding: 16px 14px 12px; }
        body ${IdentityNavButton}, body ${SectionPill} {
          text-align: center;
          padding-inline: 5px;
        }
      }
    `,
  },
} as const;
