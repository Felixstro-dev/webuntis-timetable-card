import { css } from "lit";

export const cardStyles = css`
  :host {
    display: block;
    --wtc-axis-w: 50px;
    --wtc-col-min: 226px;
    --wtc-grid: 1fr;
  }

  * {
    box-sizing: border-box;
  }

  .wtc {
    --wtc-font: "Roboto", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --wtc-tint: #ffffff;
    --wtc-bg: #0a0e13;
    --wtc-head: #0e141b;
    --wtc-col: #0c1118;
    --wtc-surface: #141b24;
    --wtc-block-bg: #17202b;
    --wtc-event-bg: #101821;
    --wtc-border: #2c3846;
    --wtc-border-strong: #465668;
    --wtc-border-soft: #1f2a35;
    --wtc-grid-line: rgba(255, 255, 255, 0.065);
    --wtc-grid-line-major: rgba(255, 255, 255, 0.13);
    --wtc-text: #f2f6fa;
    --wtc-text-2: #c3cedb;
    --wtc-muted: #8c9aab;
    --wtc-hover: rgba(255, 255, 255, 0.08);
    --wtc-warn: #f6b73c;
    --wtc-danger: #ff738a;
    --wtc-danger-bg: #2a1219;
    --wtc-info: #7fa9dc;
    --wtc-shadow: 0 14px 36px rgba(0, 0, 0, 0.42);
    --wtc-now: #ffffff;
    --wtc-nowline: #ff5a5f;
    --wtc-nowline-contrast: #ffffff;

    font-family: var(--wtc-font);
    color: var(--wtc-text);
    background: var(--wtc-bg);
    border: 1px solid var(--wtc-border);
    border-radius: 18px;
    box-shadow: var(--wtc-shadow);
    overflow: clip;
    line-height: 1.35;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  .wtc.theme-dark:not(.hc) {
    --wtc-bg: #0d1218;
    --wtc-head: #111820;
    --wtc-col: #0f151c;
    --wtc-surface: #18202a;
    --wtc-block-bg: #1b2532;
    --wtc-event-bg: #131c26;
    --wtc-border: #27323f;
    --wtc-border-strong: #3d4c5e;
    --wtc-border-soft: #1d2732;
    --wtc-grid-line: rgba(255, 255, 255, 0.05);
    --wtc-grid-line-major: rgba(255, 255, 255, 0.1);
    --wtc-text: #edf2f7;
    --wtc-text-2: #b8c4d2;
    --wtc-muted: #7f8ea0;
    --wtc-danger: #ff6b84;
    --wtc-nowline: #ff7a7f;
  }

  .wtc.theme-light {
    --wtc-tint: #000000;
    --wtc-bg: #eef2f6;
    --wtc-head: #ffffff;
    --wtc-col: #f7f9fb;
    --wtc-surface: #ffffff;
    --wtc-block-bg: #ffffff;
    --wtc-event-bg: #eef2f7;
    --wtc-border: #c7d2dd;
    --wtc-border-strong: #95a5b6;
    --wtc-border-soft: #dde5ec;
    --wtc-grid-line: rgba(15, 30, 45, 0.06);
    --wtc-grid-line-major: rgba(15, 30, 45, 0.13);
    --wtc-text: #111a23;
    --wtc-text-2: #35434f;
    --wtc-muted: #5c6a79;
    --wtc-hover: rgba(15, 30, 45, 0.06);
    --wtc-warn: #96590a;
    --wtc-danger: #b0123a;
    --wtc-danger-bg: #fbe7ec;
    --wtc-info: #2f6398;
    --wtc-shadow: 0 10px 26px rgba(30, 45, 60, 0.14);
    --wtc-nowline: #d92d3a;
  }

  .wtc.theme-light.hc {
    --wtc-bg: #e9eef3;
    --wtc-col: #f3f6f9;
    --wtc-border: #9fadbc;
    --wtc-border-strong: #6f8092;
    --wtc-border-soft: #c9d3dd;
    --wtc-text: #000000;
    --wtc-text-2: #1f2b36;
    --wtc-muted: #485564;
    --wtc-grid-line: rgba(15, 30, 45, 0.09);
    --wtc-grid-line-major: rgba(15, 30, 45, 0.18);
  }

  .wtc.compact {
    --wtc-col-min: 208px;
  }

  /* ---------- Header ---------- */

  .wtc-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .wtc-offline {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0 14px 10px;
    padding: 7px 10px;
    border-radius: 9px;
    border: 1px solid color-mix(in srgb, var(--wtc-warn) 45%, transparent);
    background: color-mix(in srgb, var(--wtc-warn) 12%, transparent);
    color: color-mix(in srgb, var(--wtc-warn) 72%, var(--wtc-text));
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.35;
  }

  .wtc-offline svg {
    width: 14px;
    height: 14px;
    flex: 0 0 auto;
  }

  .wtc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px 18px;
    flex-wrap: wrap;
    padding: 15px 18px 8px;
  }

  .wtc-title-wrap {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .wtc-title {
    margin: 0;
    font-size: 19px;
    line-height: 1.25;
    font-weight: 750;
    letter-spacing: -0.015em;
    color: var(--wtc-text);
  }

  .wtc-sub {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    font-size: 12.5px;
    font-weight: 550;
    color: var(--wtc-muted);
    font-variant-numeric: tabular-nums;
  }

  .wtc-sub svg {
    width: 14px;
    height: 14px;
    flex: 0 0 auto;
  }

  .wtc-sub .wtc-sub-sep {
    opacity: 0.55;
  }

  .wtc-controls {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
  }

  .wtc-btn {
    appearance: none;
    border: 1px solid var(--wtc-border);
    background: var(--wtc-surface);
    color: var(--wtc-text-2);
    height: 34px;
    padding: 0 11px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font: inherit;
    font-size: 12.5px;
    font-weight: 650;
    line-height: 1;
    cursor: pointer;
    transition:
      background 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease;
  }

  .wtc-btn:hover {
    background: var(--wtc-hover);
    border-color: var(--wtc-border-strong);
    color: var(--wtc-text);
  }

  .wtc-btn:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .wtc-btn.icon-only {
    width: 34px;
    padding: 0;
  }

  .wtc-btn svg {
    width: 18px;
    height: 18px;
    flex: 0 0 auto;
  }

  .wtc-btn.today-btn {
    padding: 0 12px;
  }

  .wtc-btn.refresh-btn {
    margin-left: 4px;
    color: var(--wtc-text);
    border-color: color-mix(in srgb, var(--wtc-accent) 45%, var(--wtc-border));
    background: color-mix(in srgb, var(--wtc-accent) 14%, var(--wtc-surface));
  }

  .wtc-btn.refresh-btn:hover {
    background: color-mix(in srgb, var(--wtc-accent) 24%, var(--wtc-surface));
  }

  .wtc-btn.refresh-btn.spinning svg {
    animation: wtc-spin 0.9s linear infinite;
  }

  .wtc button:focus-visible {
    outline: 2px solid var(--wtc-accent);
    outline-offset: 2px;
  }

  /* ---------- Day tabs ---------- */

  .wtc-days {
    position: sticky;
    top: 0;
    z-index: 8;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    padding: 4px 18px 12px;
    background: color-mix(in srgb, var(--wtc-bg) 92%, transparent);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .wtc-day {
    position: relative;
    appearance: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    min-width: 0;
    padding: 7px 4px 8px;
    border-radius: 11px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--wtc-text-2);
    font: inherit;
    cursor: pointer;
    transition:
      background 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease;
  }

  .wtc-day:hover {
    background: var(--wtc-hover);
  }

  .wtc-day .d-name {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--wtc-muted);
    line-height: 1.3;
  }

  .wtc-day .d-today {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.05em;
    padding: 0 4px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--wtc-accent) 26%, transparent);
    color: color-mix(in srgb, var(--wtc-accent) 50%, var(--wtc-tint));
    line-height: 1.45;
  }

  .wtc-day .d-date {
    font-size: 14px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
  }

  .wtc-day.selected {
    background: color-mix(in srgb, var(--wtc-accent) 15%, var(--wtc-surface));
    border-color: color-mix(in srgb, var(--wtc-accent) 52%, var(--wtc-border));
    box-shadow: inset 0 -2px 0 var(--wtc-accent);
    color: var(--wtc-text);
  }

  .wtc-day.selected .d-name {
    color: var(--wtc-text-2);
  }

  .wtc-day .d-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 5px;
    margin-top: 2px;
  }

  .wtc-day .d-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--wtc-muted);
    flex: 0 0 auto;
  }

  .wtc-day .d-dot.exam {
    background: var(--wtc-status-exam);
  }

  .wtc-day .d-dot.exam.suspected {
    background: transparent;
    box-shadow: inset 0 0 0 1.5px var(--wtc-status-exam);
  }

  .wtc-day .d-dot.change {
    background: var(--wtc-status-modified);
  }

  .wtc-day .d-dot.holiday {
    background: var(--wtc-info);
  }

  .wtc-day .d-dot.error {
    background: var(--wtc-danger);
  }

  /* ---------- Board / scroller ---------- */

  .wtc-board {
    padding: 0 14px 12px;
  }

  .wtc-scroller {
    overflow-x: auto;
    overflow-y: hidden;
    border: 1px solid var(--wtc-border);
    border-radius: 14px;
    background: var(--wtc-col);
    overscroll-behavior-x: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: var(--wtc-border-strong) transparent;
  }

  .wtc-scroller::-webkit-scrollbar {
    height: 8px;
  }

  .wtc-scroller::-webkit-scrollbar-thumb {
    background: var(--wtc-border-strong);
    border-radius: 8px;
  }

  .wtc-scroller::-webkit-scrollbar-track {
    background: transparent;
  }

  .wtc-canvas {
    width: 100%;
    min-width: calc(var(--wtc-axis-w) + var(--wtc-cols, 1) * var(--wtc-col-min));
  }

  .wtc-row {
    display: grid;
    grid-template-columns: var(--wtc-axis-w) repeat(var(--wtc-cols, 1), minmax(0, 1fr));
  }

  .wtc-corner {
    position: sticky;
    left: 0;
    z-index: 6;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--wtc-head);
    border-right: 1px solid var(--wtc-border);
    border-bottom: 1px solid var(--wtc-border);
    color: var(--wtc-muted);
    font-size: 9.5px;
    font-weight: 750;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding-top: 3px;
  }

  .wtc-childhead {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 9px 12px 8px;
    background: var(--wtc-head);
    border-bottom: 1px solid var(--wtc-border);
    border-left: 1px solid var(--wtc-border-soft);
    border-top: 3px solid var(--child-accent, var(--wtc-accent));
    padding-top: 7px;
  }

  .wtc-childhead.first {
    border-left-color: transparent;
  }

  .ch-top {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .ch-avatar {
    width: 34px;
    height: 34px;
    flex: 0 0 auto;
    border-radius: 50%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.01em;
    color: var(--child-accent-contrast, #071018);
    background: var(--child-accent, var(--wtc-accent));
    border: 1px solid color-mix(in srgb, var(--child-accent, var(--wtc-accent)) 65%, #ffffff);
  }

  .ch-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .ch-id {
    min-width: 0;
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .ch-name {
    font-size: 15.5px;
    font-weight: 750;
    letter-spacing: -0.01em;
    line-height: 1.25;
    color: var(--wtc-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ch-sub {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 550;
    color: var(--wtc-text-2);
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-variant-numeric: tabular-nums;
  }

  .ch-sub svg {
    width: 13px;
    height: 13px;
    flex: 0 0 auto;
    color: var(--wtc-muted);
  }

  .ch-sub.muted {
    color: var(--wtc-muted);
  }

  .ch-sub.live {
    color: var(--wtc-text-2);
    font-weight: 600;
  }

  .ch-sub .live-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .live-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex: 0 0 auto;
    background: var(--wtc-nowline);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--wtc-nowline) 22%, transparent);
    animation: wtc-pulse 2s ease-in-out infinite;
  }

  .ch-exam {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 750;
    letter-spacing: 0.01em;
    white-space: nowrap;
    color: color-mix(in srgb, var(--wtc-status-exam) 45%, var(--wtc-tint));
    background: color-mix(in srgb, var(--wtc-status-exam) 15%, transparent);
    border: 1px solid color-mix(in srgb, var(--wtc-status-exam) 48%, transparent);
  }

  .ch-exam.suspected {
    border-style: dashed;
    background: transparent;
  }

  .ch-meta {
    display: flex;
    align-items: center;
    gap: 5px 6px;
    min-height: 21px;
    min-width: 0;
    flex-wrap: wrap;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 21px;
    padding: 0 7px;
    border-radius: 999px;
    border: 1px solid var(--wtc-border-soft);
    background: var(--wtc-surface);
    color: var(--wtc-text-2);
    font-size: 11px;
    font-weight: 650;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  .chip svg {
    width: 12px;
    height: 12px;
    flex: 0 0 auto;
    opacity: 0.8;
  }

  .chip.changes {
    color: color-mix(in srgb, var(--wtc-warn) 70%, var(--wtc-text));
    border-color: color-mix(in srgb, var(--wtc-warn) 35%, var(--wtc-border-soft));
    background: color-mix(in srgb, var(--wtc-warn) 10%, transparent);
  }

  .chip.unassigned {
    color: color-mix(in srgb, var(--wtc-danger) 68%, var(--wtc-text));
    border-color: color-mix(in srgb, var(--wtc-danger) 38%, var(--wtc-border-soft));
    border-style: dashed;
    background: color-mix(in srgb, var(--wtc-danger) 9%, transparent);
  }

  .ch-sync {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    min-width: 0;
    font-size: 10.5px;
    font-weight: 550;
    color: var(--wtc-muted);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  .sync-stale {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 19px;
    padding: 0 6px;
    border-radius: 999px;
    color: var(--wtc-warn);
    background: color-mix(in srgb, var(--wtc-warn) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--wtc-warn) 45%, transparent);
    font-size: 10px;
    font-weight: 750;
    white-space: nowrap;
  }

  .sync-stale svg {
    width: 11px;
    height: 11px;
  }

  .mini-retry {
    appearance: none;
    border: 1px solid var(--wtc-border);
    background: var(--wtc-surface);
    color: var(--wtc-text-2);
    width: 21px;
    height: 21px;
    padding: 0;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex: 0 0 auto;
  }

  .mini-retry:hover {
    color: var(--wtc-text);
    border-color: var(--wtc-border-strong);
    background: var(--wtc-hover);
  }

  .mini-retry svg {
    width: 13px;
    height: 13px;
  }

  /* ---------- Body / axis ---------- */

  .wtc-body {
    position: relative;
    background: var(--wtc-col);
  }

  .wtc-axis {
    position: sticky;
    left: 0;
    z-index: 5;
    height: 100%;
    background: var(--wtc-col);
    border-right: 1px solid var(--wtc-border);
  }

  .wtc-axis::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: -9px;
    width: 9px;
    pointer-events: none;
    background: linear-gradient(to right, rgba(0, 0, 0, 0.22), transparent);
    opacity: 0.55;
  }

  .wtc.theme-light .wtc-axis::after {
    background: linear-gradient(to right, rgba(20, 35, 50, 0.12), transparent);
  }

  .wtc-tick {
    position: absolute;
    right: 8px;
    transform: translateY(-50%);
    font-size: 10px;
    font-weight: 650;
    color: var(--wtc-muted);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.01em;
    white-space: nowrap;
    line-height: 1;
  }

  .wtc-now-tag {
    position: absolute;
    left: 4px;
    right: 4px;
    transform: translateY(-50%);
    z-index: 7;
    text-align: center;
    padding: 2px 0 2px;
    border-radius: 6px;
    background: var(--wtc-nowline);
    color: var(--wtc-nowline-contrast, #ffffff);
    font-size: 9.5px;
    font-weight: 800;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    box-shadow: 0 0 0 2px var(--wtc-col);
  }

  .wtc-lines {
    position: absolute;
    top: 0;
    bottom: 0;
    left: var(--wtc-axis-w);
    right: 0;
    z-index: 1;
    pointer-events: none;
  }

  .wtc-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 0;
    border-top: 1px solid var(--wtc-grid-line);
  }

  .wtc-line.major {
    border-top-color: var(--wtc-grid-line-major);
  }

  .wtc-col {
    position: relative;
    z-index: 2;
    height: 100%;
    min-width: 0;
    border-left: 1px solid var(--wtc-border-soft);
  }

  .wtc-col.first {
    border-left-color: transparent;
  }

  .wtc-nowline {
    position: absolute;
    left: var(--wtc-axis-w);
    right: 0;
    height: 0;
    z-index: 4;
    border-top: 2px solid var(--wtc-nowline);
    pointer-events: none;
    box-shadow: 0 0 10px color-mix(in srgb, var(--wtc-nowline) 55%, transparent);
  }

  .wtc-nowline::before {
    content: "";
    position: absolute;
    left: -4px;
    top: -5px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--wtc-nowline);
    box-shadow: 0 0 0 2px var(--wtc-col);
  }

  /* ---------- Lesson blocks ---------- */

  .wtc-block {
    position: absolute;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 1px;
    margin: 0;
    padding: 4px 6px 4px 7px;
    appearance: none;
    font: inherit;
    line-height: inherit;
    text-align: left;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    border-radius: 7px;
    overflow: hidden;
    background: color-mix(in srgb, var(--c) 17%, var(--wtc-block-bg));
    border: 1px solid color-mix(in srgb, var(--c) 36%, transparent);
    border-left: 3px solid var(--c);
    color: var(--wtc-text);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
    transition:
      filter 0.12s ease,
      box-shadow 0.12s ease;
  }

  .wtc-block:hover {
    filter: brightness(1.07);
    z-index: 3;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  }

  .wtc-block:active {
    filter: brightness(0.95);
  }

  .wtc-block:focus-visible,
  .wtc-agenda-item:focus-visible {
    outline: 2px solid var(--wtc-accent);
    outline-offset: 2px;
    z-index: 6;
  }

  .wtc.theme-light .wtc-block {
    box-shadow: 0 1px 2px rgba(20, 40, 60, 0.08);
  }

  .wtc-block.is-exam:not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--c) 62%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 22%, transparent);
  }

  .wtc-block.is-current:not(.is-event):not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--wtc-nowline) 55%, var(--wtc-border));
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--wtc-nowline) 32%, transparent),
      0 4px 14px color-mix(in srgb, var(--wtc-nowline) 18%, transparent);
  }

  .wtc-block.is-current:not(.is-event):not(.is-cancelled)::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      var(--wtc-nowline) 0 var(--wtc-progress, 0%),
      transparent var(--wtc-progress, 0%) 100%
    );
  }

  .wtc-block.is-cancelled .blk-subject {
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
    text-decoration-color: color-mix(in srgb, var(--wtc-status-cancelled) 65%, var(--wtc-text));
    color: var(--wtc-text-2);
  }

  .wtc-block.is-event {
    background: var(--wtc-event-bg);
    border: 1px dashed var(--wtc-border-strong);
    border-left: 3px solid var(--wtc-info);
    box-shadow: none;
  }

  .blk-row1 {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    min-width: 0;
    flex: 0 0 auto;
  }

  .blk-subject {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 12.5px;
    font-weight: 750;
    line-height: 1.22;
    letter-spacing: -0.005em;
    color: var(--wtc-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .wtc-block.is-event .blk-subject {
    font-weight: 650;
    color: var(--wtc-text);
  }

  .blk-time {
    flex: 0 0 auto;
    font-size: 10px;
    font-weight: 650;
    line-height: 1.3;
    color: var(--wtc-text-2);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.005em;
    white-space: nowrap;
  }

  .blk-row2 {
    display: flex;
    align-items: center;
    gap: 3px 5px;
    min-width: 0;
    flex: 0 0 auto;
    overflow: hidden;
  }

  .blk-badges {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    flex: 0 0 auto;
  }

  .blk-badge {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    padding: 0 4px;
    height: 14px;
    border-radius: 4px;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.045em;
    text-transform: uppercase;
    white-space: nowrap;
    line-height: 1;
    color: color-mix(in srgb, var(--bc) 58%, var(--wtc-tint));
    background: color-mix(in srgb, var(--bc) 22%, transparent);
    border: 1px solid color-mix(in srgb, var(--bc) 46%, transparent);
  }

  .blk-meta {
    display: flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
    flex: 0 1 auto;
    overflow: hidden;
    font-size: 10.5px;
    font-weight: 500;
    line-height: 1.3;
    color: var(--wtc-text-2);
    white-space: nowrap;
  }

  .meta-part {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 0 1 auto;
  }

  .meta-sep {
    flex: 0 0 auto;
    opacity: 0.6;
  }

  .meta-old {
    color: var(--wtc-muted);
  }

  .meta-old s {
    text-decoration-thickness: 1px;
  }

  .blk-row3 {
    display: flex;
    flex-direction: column;
    gap: 0;
    min-width: 0;
    flex: 0 0 auto;
  }

  .blk-orig {
    font-size: 10.5px;
    line-height: 1.3;
    color: var(--wtc-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .blk-orig s {
    text-decoration-thickness: 1px;
  }

  .blk-detail {
    font-size: 10.5px;
    line-height: 1.32;
    color: var(--wtc-text-2);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
  }

  /* ---------- Empty, error, loading states ---------- */

  .wtc-col-state {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 12px 14px;
    text-align: center;
    color: var(--wtc-muted);
  }

  .wtc-col-state .state-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    margin-bottom: 3px;
    border-radius: 50%;
    background: var(--wtc-surface);
    border: 1px solid var(--wtc-border-soft);
    color: var(--wtc-muted);
  }

  .wtc-col-state .state-icon svg {
    width: 16px;
    height: 16px;
  }

  .wtc-col-state .state-big {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--wtc-text-2);
    line-height: 1.35;
  }

  .wtc-col-state .state-small {
    font-size: 11.5px;
    line-height: 1.4;
    max-width: 220px;
    overflow-wrap: anywhere;
  }

  .wtc-col-state.error .state-icon {
    color: var(--wtc-danger);
    background: var(--wtc-danger-bg);
    border-color: color-mix(in srgb, var(--wtc-danger) 40%, transparent);
  }

  .wtc-col-state.error .state-big {
    color: var(--wtc-danger);
  }

  .wtc-col-state .state-action {
    appearance: none;
    margin-top: 5px;
    border: 1px solid var(--wtc-border-strong);
    background: var(--wtc-surface);
    color: var(--wtc-text);
    border-radius: 8px;
    padding: 5px 10px;
    font: inherit;
    font-size: 11.5px;
    font-weight: 650;
    cursor: pointer;
  }

  .wtc-col-state .state-action:hover {
    background: var(--wtc-hover);
  }

  .wtc-skel {
    position: absolute;
    left: 8px;
    right: 8px;
    border-radius: 7px;
    background: linear-gradient(
      90deg,
      var(--wtc-block-bg) 20%,
      color-mix(in srgb, var(--wtc-block-bg) 72%, var(--wtc-text)) 48%,
      var(--wtc-block-bg) 76%
    );
    background-size: 220% 100%;
    animation: wtc-shimmer 1.5s linear infinite;
    opacity: 0.55;
    z-index: 2;
  }

  .wtc-skel.small {
    opacity: 0.38;
  }

  /* ---------- Legend / footer ---------- */

  .wtc-legend {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 14px;
    padding: 9px 20px 13px;
    font-size: 11px;
    font-weight: 600;
    color: var(--wtc-muted);
  }

  .wtc-legend .lg-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }

  .wtc-legend .lg-dot {
    width: 8px;
    height: 8px;
    border-radius: 2px;
    background: var(--dot);
    flex: 0 0 auto;
  }

  /* ---------- Setup hint ---------- */

  .wtc-setup {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 6px;
    margin: 4px 16px 18px;
    padding: 26px 20px;
    border: 1px dashed var(--wtc-border-strong);
    border-radius: 14px;
    background: var(--wtc-col);
  }

  .wtc-setup .setup-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--wtc-accent) 16%, var(--wtc-surface));
    color: var(--wtc-accent);
    border: 1px solid color-mix(in srgb, var(--wtc-accent) 40%, transparent);
  }

  .wtc-setup .setup-title {
    font-size: 15px;
    font-weight: 750;
    color: var(--wtc-text);
  }

  .wtc-setup p {
    margin: 0;
    max-width: 460px;
    font-size: 12.5px;
    line-height: 1.5;
    color: var(--wtc-text-2);
  }

  /* ---------- Agenda / list view (narrow screens or manual toggle) ---------- */

  .wtc-agenda {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 12px;
    padding: 0 14px 12px;
  }

  .wtc-agenda-panel {
    min-width: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--wtc-border);
    border-radius: 14px;
    background: var(--wtc-col);
    overflow: hidden;
  }

  .wtc-agenda-panel .wtc-childhead {
    border-left: none;
    border-radius: 0;
  }

  .wtc-agenda-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px;
  }

  .wtc-agenda-item {
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr);
    gap: 9px;
    align-items: stretch;
    width: 100%;
    margin: 0;
    padding: 8px 9px 8px 8px;
    appearance: none;
    font: inherit;
    line-height: inherit;
    text-align: left;
    color: var(--wtc-text);
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--c) 34%, transparent);
    border-left: 3px solid var(--c);
    background: color-mix(in srgb, var(--c) 13%, var(--wtc-block-bg));
    min-width: 0;
    transition:
      filter 0.12s ease,
      box-shadow 0.12s ease;
  }

  .wtc-agenda-item:hover {
    filter: brightness(1.05);
  }

  .wtc-agenda-item:active {
    filter: brightness(0.95);
  }

  .wtc-agenda-item.is-event {
    background: var(--wtc-event-bg);
    border: 1px dashed var(--wtc-border-strong);
    border-left: 3px solid var(--wtc-info);
  }

  .wtc-agenda-item.is-exam:not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
    border-left-color: var(--c);
  }

  .wtc-agenda-item.is-current:not(.is-event):not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--wtc-nowline) 52%, var(--wtc-border));
    border-left-color: var(--wtc-nowline);
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--wtc-nowline) 26%, transparent),
      0 3px 12px color-mix(in srgb, var(--wtc-nowline) 14%, transparent);
  }

  .wtc-agenda-item.is-next {
    border-style: dashed;
  }

  .wtc-agenda-item.is-cancelled {
    background: color-mix(in srgb, var(--c) 8%, var(--wtc-block-bg));
  }

  .ag-time {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 1px;
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
    padding-right: 7px;
    border-right: 1px solid var(--wtc-border-soft);
  }

  .ag-start {
    font-size: 14px;
    font-weight: 750;
    color: var(--wtc-text);
  }

  .ag-end {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--wtc-muted);
  }

  .ag-body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .ag-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 3px 6px;
    min-width: 0;
  }

  .ag-subject {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 13.5px;
    font-weight: 750;
    line-height: 1.28;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .wtc-agenda-item.is-cancelled .ag-subject {
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
    text-decoration-color: color-mix(in srgb, var(--wtc-status-cancelled) 65%, var(--wtc-text));
    color: var(--wtc-text-2);
  }

  .ag-badges {
    flex-wrap: wrap;
    flex: 0 0 auto;
    max-width: 100%;
  }

  .wtc-agenda-item .blk-badge {
    height: 16px;
    font-size: 9px;
    padding: 0 5px;
  }

  .ag-badges .blk-badge.ag-live-badge.now {
    color: var(--wtc-nowline);
    background: color-mix(in srgb, var(--wtc-nowline) 14%, transparent);
    border-color: color-mix(in srgb, var(--wtc-nowline) 48%, transparent);
  }

  .ag-badges .blk-badge.ag-live-badge.next {
    --bc: var(--wtc-accent);
  }

  .wtc-agenda-item .blk-meta {
    flex-wrap: wrap;
    white-space: normal;
    font-size: 11.5px;
    gap: 2px 5px;
  }

  .wtc-agenda-item .meta-part {
    overflow: visible;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .ag-detail {
    display: block;
    margin-top: 1px;
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--wtc-text-2);
    overflow-wrap: anywhere;
  }

  .wtc-agenda-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 5px;
    padding: 24px 14px;
    min-height: 136px;
    color: var(--wtc-text-2);
  }

  .wtc-agenda-state.error .state-icon,
  .wtc-agenda-state.error .state-big {
    color: var(--wtc-danger);
  }

  .wtc-agenda-state .state-action {
    margin-top: 5px;
    height: 30px;
    padding: 0 11px;
    border-radius: 8px;
    border: 1px solid color-mix(in srgb, var(--wtc-accent) 55%, var(--wtc-border));
    background: color-mix(in srgb, var(--wtc-accent) 14%, var(--wtc-surface));
    color: var(--wtc-text);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }

  /* ---------- Animations ---------- */

  @keyframes wtc-pulse {
    0%,
    100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.55;
      transform: scale(0.82);
    }
  }

  @keyframes wtc-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes wtc-shimmer {
    from {
      background-position: 120% 0;
    }
    to {
      background-position: -120% 0;
    }
  }

  /* ---------- Lesson detail dialog ---------- */

  .wtc-detail {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--wtc-text);
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(86vh, 780px);
    max-height: min(86dvh, 780px);
    overflow: visible;
  }

  .wtc-detail::backdrop {
    background: rgba(3, 7, 12, 0.62);
    backdrop-filter: blur(2px);
  }

  .detail-sheet {
    display: flex;
    flex-direction: column;
    max-height: min(86vh, 780px);
    max-height: min(86dvh, 780px);
    background: var(--wtc-head);
    color: var(--wtc-text);
    border: 1px solid var(--wtc-border);
    border-top: 4px solid var(--c, var(--wtc-accent));
    border-radius: 18px;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
    overflow: hidden;
  }

  @media (prefers-reduced-motion: no-preference) {
    .wtc-detail[open] .detail-sheet {
      animation: wtc-sheet-in 0.18s ease-out;
    }
  }

  @keyframes wtc-sheet-in {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.985);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .detail-head {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 10px 8px 18px;
    border-bottom: 1px solid var(--wtc-border-soft);
  }

  .detail-who {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .detail-child {
    font-size: 11.5px;
    font-weight: 750;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--wtc-accent);
  }

  .detail-date {
    font-size: 13.5px;
    font-weight: 650;
    color: var(--wtc-text-2);
  }

  .detail-close {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: 0;
    padding: 0;
    appearance: none;
    border: 1px solid transparent;
    border-radius: 12px;
    background: transparent;
    color: var(--wtc-text-2);
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .detail-close:hover {
    background: var(--wtc-hover);
    color: var(--wtc-text);
  }

  .detail-close:active {
    background: var(--wtc-hover);
  }

  .detail-close:focus-visible,
  .detail-done:focus-visible {
    outline: 2px solid var(--wtc-accent);
    outline-offset: 2px;
  }

  .detail-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px 18px 10px;
  }

  .detail-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px 10px;
  }

  .detail-title {
    flex: 1 1 auto;
    min-width: 0;
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    line-height: 1.25;
    letter-spacing: -0.01em;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .detail-badges {
    flex: 0 0 auto;
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
    padding-top: 3px;
  }

  .detail-badges .blk-badge {
    height: 20px;
    padding: 0 7px;
    font-size: 10px;
    border-radius: 5px;
  }

  .detail-subline {
    margin-top: -7px;
    font-size: 13px;
    color: var(--wtc-text-2);
    overflow-wrap: anywhere;
  }

  .detail-subline s,
  .detail-old s {
    text-decoration-thickness: 1px;
  }

  .detail-time {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 8px;
    padding: 10px 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--c, var(--wtc-accent)) 13%, var(--wtc-surface));
    border: 1px solid color-mix(in srgb, var(--c, var(--wtc-accent)) 34%, transparent);
    color: var(--wtc-text-2);
    font-size: 13px;
  }

  .detail-time svg {
    flex: 0 0 auto;
    color: var(--wtc-text);
  }

  .detail-time-range {
    font-size: 16px;
    font-weight: 750;
    color: var(--wtc-text);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .detail-time-meta {
    font-size: 12.5px;
  }

  .detail-list {
    display: flex;
    flex-direction: column;
    margin: 0;
  }

  .detail-row {
    display: grid;
    grid-template-columns: 94px minmax(0, 1fr);
    gap: 4px 12px;
    align-items: baseline;
    padding: 8px 0;
    border-top: 1px solid var(--wtc-border-soft);
  }

  .detail-row:first-child {
    border-top: none;
  }

  .detail-row dt {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--wtc-muted);
  }

  .detail-row dd {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .detail-old {
    font-weight: 500;
    color: var(--wtc-muted);
  }

  .detail-section {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 12px;
    border-top: 1px solid var(--wtc-border-soft);
  }

  .detail-section h4 {
    margin: 0;
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--wtc-muted);
  }

  .detail-exam-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 8px;
    font-size: 14px;
    font-weight: 650;
    color: var(--wtc-text);
  }

  .detail-exam-line .blk-badge {
    height: 20px;
    padding: 0 7px;
    font-size: 10px;
  }

  .detail-exam-src {
    font-size: 12.5px;
    color: var(--wtc-text-2);
    overflow-wrap: anywhere;
  }

  .detail-bullets {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding-left: 18px;
    font-size: 13.5px;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .detail-bullets li::marker {
    color: var(--wtc-muted);
  }

  .detail-note {
    margin: 0;
    padding: 9px 11px;
    border-radius: 10px;
    border: 1px solid var(--wtc-border-soft);
    background: var(--wtc-surface);
    font-size: 14px;
    line-height: 1.45;
    color: var(--wtc-text);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .detail-raw {
    padding-top: 2px;
    font-size: 11px;
    color: var(--wtc-muted);
    overflow-wrap: anywhere;
  }

  .detail-foot {
    flex: 0 0 auto;
    display: flex;
    justify-content: flex-end;
    padding: 10px 18px calc(12px + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--wtc-border-soft);
    background: var(--wtc-head);
  }

  .detail-done {
    min-height: 44px;
    margin: 0;
    padding: 0 22px;
    appearance: none;
    border: 1px solid var(--wtc-border-strong);
    border-radius: 12px;
    background: var(--wtc-surface);
    color: var(--wtc-text);
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .detail-done:hover {
    background: var(--wtc-hover);
  }

  .detail-done:active {
    background: var(--wtc-hover);
  }

  /* ---------- Responsive ---------- */

  @media (max-width: 640px) {
    /* Bottom sheet: full width, anchored to the bottom edge for thumbs. */
    .wtc-detail {
      inset: auto 0 0 0;
      margin: 0;
      width: 100%;
      max-width: 100%;
      max-height: 90vh;
      max-height: 90dvh;
    }

    .detail-sheet {
      max-height: 90vh;
      max-height: 90dvh;
      border-left: none;
      border-right: none;
      border-bottom: none;
      border-radius: 20px 20px 0 0;
    }

    @media (prefers-reduced-motion: no-preference) {
      .wtc-detail[open] .detail-sheet {
        animation: wtc-sheet-up 0.2s ease-out;
      }
    }

    .detail-head {
      padding: 8px 8px 6px 16px;
    }

    .detail-body {
      padding: 14px 16px 8px;
    }

    .detail-title {
      font-size: 19px;
    }

    .detail-row {
      grid-template-columns: 84px minmax(0, 1fr);
    }

    .detail-foot {
      padding: 10px 16px calc(12px + env(safe-area-inset-bottom, 0px));
    }

    .detail-done {
      width: 100%;
    }
  }

  @keyframes wtc-sheet-up {
    from {
      opacity: 0;
      transform: translateY(28px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  @media (max-width: 720px) {
    :host {
      --wtc-axis-w: 44px;
      /* Wide enough that two overlapping tracks still show readable labels;
         narrower screens scroll the board horizontally. */
      --wtc-col-min: 244px;
    }

    .wtc-agenda {
      grid-template-columns: 1fr;
      padding: 0 8px 8px;
    }

    .wtc-offline {
      margin: 0 10px 8px;
    }

    .wtc {
      border-radius: 15px;
    }

    .wtc-top {
      padding: 12px 12px 8px;
      gap: 8px 10px;
    }

    .wtc-title {
      font-size: 17px;
    }

    .wtc-sub {
      font-size: 11.5px;
    }

    .wtc-controls {
      gap: 5px;
    }

    .wtc-btn {
      height: 32px;
      font-size: 12px;
      padding: 0 9px;
    }

    .wtc-btn.icon-only {
      width: 32px;
    }

    .wtc-days {
      padding: 2px 10px 10px;
      gap: 4px;
    }

    .wtc-day {
      padding: 6px 2px 7px;
    }

    .wtc-day .d-name {
      font-size: 9.5px;
      letter-spacing: 0.05em;
      gap: 3px;
    }

    .wtc-day .d-today {
      font-size: 8px;
      padding: 0 3px;
    }

    .wtc-day .d-date {
      font-size: 13px;
    }

    .wtc-board {
      padding: 0 8px 8px;
    }

    .wtc-legend {
      padding: 8px 12px 12px;
      gap: 5px 11px;
      font-size: 10.5px;
    }

    .wtc-childhead {
      padding: 8px 10px 7px;
    }

    .wtc-tick {
      right: 5px;
      font-size: 9.5px;
    }

    .wtc-now-tag {
      left: 3px;
      right: 3px;
      font-size: 9px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wtc-btn.refresh-btn.spinning svg,
    .wtc-skel,
    .live-dot {
      animation: none;
    }

    .wtc-btn,
    .wtc-day,
    .wtc-block,
    .wtc-agenda-item {
      transition: none;
    }
  }
`;
