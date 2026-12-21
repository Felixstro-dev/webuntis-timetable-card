import { LitElement, html, nothing, type TemplateResult } from "lit";
import type {
  ChildDayView,
  ChildRuntimeState,
  ExamInfo,
  Lesson,
  ResolvedCardConfig,
  WebuntisTimetableCardConfig,
} from "../data/types";
import { normalizeConfig } from "../config/schema";
import {
  addDays,
  formatDateRange,
  formatGermanDate,
  formatGermanShortDate,
  getDefaultSelection,
  getWeekDates,
  isoWeekNumber,
  minutesToTime,
  nowMinutesInTimeZone,
  parseTimeString,
  todayInTimeZone,
  weekdayIndex,
  weekdayLongName,
  weekdayShortName,
} from "../data/time";
import { buildChildDayView, ChildManager } from "../data/child-manager";
import {
  describeCurrentNext,
  summarizeDayViews,
  type DaySummary,
} from "../data/day-status";
import { sharedCache } from "../data/cache-manager";
import { WebuntisClient, type HomeAssistantLike } from "../data/webuntis-client";
import {
  blockGeometry,
  buildTimelineTicks,
  COMPACT_MINUTE_HEIGHT,
  computeTimelineBounds,
  DEFAULT_MINUTE_HEIGHT,
  formatLessonTime,
  layoutOverlaps,
  nowLineTop,
  type PositionedEntry,
  type TimelineBounds,
} from "../data/timeline";
import { buildLessonPresentation, type LessonPresentation } from "./presentation";
import { buildAgendaEntries, type AgendaEntry } from "./agenda";
import { buildLessonDetail } from "./detail";
import {
  accentContrastColor,
  formatDateTimeTitle,
  formatLastUpdate,
  resolveAvatar,
} from "./helpers";
import { icon } from "./icons";
import { cardStyles } from "./styles";

const CLOCK_TICK_MS = 15_000;

export class WebuntisTimetableCard extends LitElement {
  static override styles = cardStyles;

  static getConfigElement(): HTMLElement {
    return document.createElement("webuntis-timetable-card-editor");
  }

  static getStubConfig(): WebuntisTimetableCardConfig {
    return {
      type: "custom:webuntis-timetable-card",
      title: "Familien-Stundenplan",
      children: [],
    };
  }

  /** Instance fallbacks for frontends that look up the helpers on the element. */
  getConfigElement(): HTMLElement {
    return (this.constructor as typeof WebuntisTimetableCard).getConfigElement();
  }

  getStubConfig(): WebuntisTimetableCardConfig {
    return (this.constructor as typeof WebuntisTimetableCard).getStubConfig();
  }

  private _hass?: HomeAssistantLike;
  private _config?: ResolvedCardConfig;
  private readonly _client: WebuntisClient;
  private readonly _manager: ChildManager;
  private readonly _states = new Map<string, ChildRuntimeState>();

  private _weekStart = "";
  private _selectedDate = "";
  private _selectionInitialized = false;
  private _userNavigated = false;

  private _today = "";
  private _nowMinutes = 0;
  private _lastClockKey = "";

  private _clockTimer?: number;
  private _refreshTimer?: number;

  private _isNarrow = false;
  private _agendaOverride: boolean | undefined;
  private _mediaQuery?: MediaQueryList;
  private _touchStart?: { x: number; y: number; time: number; blocked: boolean };
  private _detail?: { lesson: Lesson; childName: string };

  private readonly _onVisibilityChange = (): void => {
    if (typeof document !== "undefined" && document.visibilityState === "visible") {
      this.updateClock();
      this._manager.refreshStale();
    }
  };

  private readonly _onMediaChange = (event: MediaQueryListEvent): void => {
    this._isNarrow = event.matches;
    this.requestUpdate();
  };

  constructor() {
    super();
    this._client = new WebuntisClient(() => this._hass);
    this._manager = new ChildManager({
      client: this._client,
      cache: sharedCache,
      onUpdate: (childId, state) => this.handleChildUpdate(childId, state),
      timeZone: () => this.timeZone(),
    });
    this.updateClock();
  }

  /* ---------- Home Assistant card API ---------- */

  setConfig(config: unknown): void {
    const normalized = normalizeConfig(config);
    const previous = this._config;
    this._config = normalized;
    this._manager.setConfig(normalized);

    for (const id of [...this._states.keys()]) {
      if (!normalized.children.some((child) => child.id === id)) {
        this._states.delete(id);
      }
    }
    if (
      this._detail &&
      !normalized.children.some((child) => child.id === this._detail?.lesson.childId)
    ) {
      this._detail = undefined;
    }

    const defaultViewChanged =
      previous !== undefined && previous.display.defaultView !== normalized.display.defaultView;
    const defaultLayoutChanged =
      previous !== undefined && previous.display.defaultLayout !== normalized.display.defaultLayout;
    if (defaultLayoutChanged) {
      // A changed configured default should take effect immediately unless the
      // user explicitly picks a view again afterwards.
      this._agendaOverride = undefined;
    }

    if (!this._selectionInitialized || (defaultViewChanged && !this._userNavigated)) {
      const selection = getDefaultSelection(this._today, normalized.display.defaultView);
      this._weekStart = selection.weekStart;
      this._selectedDate = selection.selectedDate;
      this._selectionInitialized = true;
      this._userNavigated = false;
    }

    if (this.isConnected) {
      this.configureRefreshTimer();
    }
    this.requestUpdate();
    this.loadCurrentWeek();
  }

  set hass(hass: HomeAssistantLike | undefined) {
    const previous = this._hass;
    this._hass = hass;
    if (!hass || !this._config) {
      return;
    }
    const connectionChanged = previous?.connection !== hass.connection;
    const reconnect = previous?.connected === false && hass.connected !== false;
    const timeZoneChanged = previous?.config?.time_zone !== hass.config?.time_zone;
    if (connectionChanged || timeZoneChanged) {
      this.updateClock();
      this.loadCurrentWeek();
      if (reconnect) {
        this._manager.refreshAll();
      }
      this.requestUpdate();
    } else if (previous?.connected !== hass.connected) {
      this.requestUpdate();
    }
  }

  get hass(): HomeAssistantLike | undefined {
    return this._hass;
  }

  /** Rough height for the masonry view (1 unit = 50 px). */
  getCardSize(): number {
    return 11;
  }

  /** The card wants the full width of a sections-view section. */
  getGridOptions(): { columns: "full"; rows: "auto"; min_columns: number } {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }

  /* ---------- Lifecycle ---------- */

  protected override updated(): void {
    // Open the native modal dialog after it exists in the DOM. showModal()
    // puts it into the top layer, traps focus and handles Escape for us.
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog.wtc-detail");
    if (!dialog || !this._detail || dialog.open) {
      return;
    }
    if (typeof dialog.showModal === "function") {
      try {
        dialog.showModal();
        return;
      } catch {
        // Fall through to the non-modal fallback below.
      }
    }
    dialog.setAttribute("open", "");
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setupMedia();
    this.updateClock();
    this.startTimers();
    this.loadCurrentWeek();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopTimers();
    this.teardownMedia();
  }

  private setupMedia(): void {
    if (
      this._mediaQuery ||
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const query = window.matchMedia("(max-width: 640px)");
    this._mediaQuery = query;
    this._isNarrow = query.matches;
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", this._onMediaChange);
    }
  }

  private teardownMedia(): void {
    if (!this._mediaQuery) {
      return;
    }
    if (typeof this._mediaQuery.removeEventListener === "function") {
      this._mediaQuery.removeEventListener("change", this._onMediaChange);
    }
    this._mediaQuery = undefined;
  }

  private startTimers(): void {
    if (typeof window === "undefined") {
      return;
    }
    if (!this._clockTimer) {
      this._clockTimer = window.setInterval(() => this.updateClock(), CLOCK_TICK_MS);
    }
    this.configureRefreshTimer();
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this._onVisibilityChange);
    }
  }

  private stopTimers(): void {
    if (this._clockTimer) {
      window.clearInterval(this._clockTimer);
      this._clockTimer = undefined;
    }
    if (this._refreshTimer) {
      window.clearInterval(this._refreshTimer);
      this._refreshTimer = undefined;
    }
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this._onVisibilityChange);
    }
  }

  private configureRefreshTimer(): void {
    if (this._refreshTimer) {
      window.clearInterval(this._refreshTimer);
      this._refreshTimer = undefined;
    }
    if (!this._config || !this.isConnected || typeof window === "undefined") {
      return;
    }
    const seconds = Math.max(15, this._config.cache.refreshInterval);
    // ChildManager decides from cache TTLs and retry backoff whether a tick
    // actually needs an API request.
    this._refreshTimer = window.setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }
      this._manager.refreshStale();
    }, seconds * 1000);
  }

  /* ---------- State helpers ---------- */

  private timeZone(): string {
    return (
      this._hass?.config?.time_zone ||
      Intl.DateTimeFormat().resolvedOptions().timeZone ||
      "Europe/Berlin"
    );
  }

  private updateClock(): void {
    const zone = this.timeZone();
    const now = new Date();
    const today = todayInTimeZone(zone, now);
    const minutes = nowMinutesInTimeZone(zone, now);
    const key = `${today}|${minutes}`;
    if (key === this._lastClockKey && this._today !== "") {
      return;
    }
    this._today = today;
    this._nowMinutes = minutes;
    this._lastClockKey = key;
    this.requestUpdate();
  }

  private handleChildUpdate(childId: string, state: ChildRuntimeState): void {
    this._states.set(childId, state);
    this.requestUpdate();
  }

  private loadCurrentWeek(): void {
    if (!this._config || !this._hass?.connection || !this._weekStart) {
      return;
    }
    if (this._config.children.length === 0) {
      return;
    }
    this._manager.loadWeek(this._weekStart);
  }

  private selectDate(date: string): void {
    if (date === this._selectedDate) {
      return;
    }
    this.closeDetail();
    this._selectedDate = date;
    this._userNavigated = true;
    this.requestUpdate();
  }

  private shiftWeek(delta: number): void {
    this.closeDetail();
    this._weekStart = addDays(this._weekStart, delta * 7);
    this._selectedDate = addDays(this._selectedDate, delta * 7);
    this._userNavigated = true;
    this.loadCurrentWeek();
    this.requestUpdate();
  }

  private jumpToToday(): void {
    this.closeDetail();
    const selection = getDefaultSelection(this._today, "today");
    this._weekStart = selection.weekStart;
    this._selectedDate = selection.selectedDate;
    this._userNavigated = false;
    this.loadCurrentWeek();
    this.requestUpdate();
  }

  private refreshAll(): void {
    this.updateClock();
    this._manager.refreshAll();
  }

  private retryChild(childId: string): void {
    this._manager.retryChild(childId);
  }

  private openDetail(lesson: Lesson): void {
    const child = this._config?.children.find((item) => item.id === lesson.childId);
    this._detail = { lesson, childName: child?.name ?? "" };
    this.requestUpdate();
  }

  private closeDetail(): void {
    if (!this._detail) {
      return;
    }
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>("dialog.wtc-detail");
    if (dialog?.open) {
      if (typeof dialog.close === "function") {
        try {
          dialog.close();
        } catch {
          dialog.removeAttribute("open");
        }
      } else {
        dialog.removeAttribute("open");
      }
    }
    this._detail = undefined;
    this.requestUpdate();
  }

  /** Handles the native close event (Escape key or browser-driven close). */
  private readonly _onDetailClosed = (): void => {
    if (this._detail) {
      this._detail = undefined;
      this.requestUpdate();
    }
  };

  /** Closes the dialog when the backdrop around the sheet is tapped/clicked. */
  private readonly _onDetailBackdrop = (event: MouseEvent): void => {
    if (event.target === event.currentTarget) {
      this.closeDetail();
    }
  };

  private effectiveAgenda(): boolean {
    if (this._agendaOverride !== undefined) {
      return this._agendaOverride;
    }
    const layout = this._config?.display.defaultLayout ?? "auto";
    if (layout === "agenda") {
      return true;
    }
    if (layout === "timeline") {
      return false;
    }
    return this._isNarrow;
  }

  private toggleAgenda(): void {
    this._agendaOverride = !this.effectiveAgenda();
    this.requestUpdate();
  }

  /** Moves the selected day by one school day, crossing week boundaries. */
  private stepDay(delta: number): void {
    const dates = getWeekDates(this._weekStart, 5);
    const index = Math.max(0, dates.indexOf(this._selectedDate));
    const nextIndex = index + delta;
    if (nextIndex >= 0 && nextIndex < dates.length) {
      this.selectDate(dates[nextIndex]);
      return;
    }
    this.shiftWeek(delta > 0 ? 1 : -1);
    const nextDates = getWeekDates(this._weekStart, 5);
    const target = delta > 0 ? nextDates[0] : nextDates[nextDates.length - 1];
    if (target && target !== this._selectedDate) {
      this._selectedDate = target;
      this.requestUpdate();
    }
  }

  private readonly _onKeyDown = (event: KeyboardEvent): void => {
    if (this._detail) {
      // Arrow/page keys belong to the open detail dialog, not to day navigation.
      return;
    }
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable)
    ) {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.stepDay(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      this.stepDay(1);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      this.shiftWeek(-1);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      this.shiftWeek(1);
    }
  };

  private readonly _onTouchStart = (event: TouchEvent): void => {
    if (this._detail) {
      return;
    }
    const touch = event.touches[0];
    if (!touch) {
      return;
    }
    const path = typeof event.composedPath === "function" ? event.composedPath() : [];
    const inScroller =
      !this.effectiveAgenda() &&
      path.some(
        (node) =>
          typeof (node as Element).classList?.contains === "function" &&
          (node as Element).classList.contains("wtc-scroller"),
      );
    this._touchStart = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
      blocked: inScroller,
    };
  };

  private readonly _onTouchEnd = (event: TouchEvent): void => {
    const start = this._touchStart;
    this._touchStart = undefined;
    if (!start || start.blocked) {
      return;
    }
    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (
      Date.now() - start.time > 900 ||
      Math.abs(dx) < 55 ||
      Math.abs(dx) < Math.abs(dy) * 1.5
    ) {
      return;
    }
    this.stepDay(dx < 0 ? 1 : -1);
  };

  /* ---------- Rendering ---------- */

  override render(): TemplateResult {
    if (!this._config || !this._weekStart || !this._selectedDate) {
      return html``;
    }
    const config = this._config;
    const colors = config.statusColors;
    const style = [
      `--wtc-accent:${config.appearance.accent}`,
      `--wtc-accent-contrast:${accentContrastColor(config.appearance.accent)}`,
      `--wtc-status-regular:${colors.regular}`,
      `--wtc-status-substitution:${colors.substitution}`,
      `--wtc-status-cancelled:${colors.cancelled}`,
      `--wtc-status-exam:${colors.exam}`,
      `--wtc-status-modified:${colors.modified}`,
      `--wtc-cols:${config.children.length || 1}`,
    ].join(";");
    const classes = [
      "wtc",
      `theme-${config.appearance.theme}`,
      config.appearance.highContrast ? "hc" : "",
      config.appearance.compact ? "compact" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return html`
      <section
        class=${classes}
        style=${style}
        aria-label=${config.title}
        @keydown=${this._onKeyDown}
        @touchstart=${this._onTouchStart}
        @touchend=${this._onTouchEnd}
      >
        ${this.renderTop(config)}
        ${this._hass?.connected === false ? this.renderOffline() : nothing}
        ${config.children.length === 0 ? this.renderSetup() : this.renderContent(config)}
        ${this._detail ? this.renderDetail(config) : nothing}
      </section>
    `;
  }

  private renderOffline(): TemplateResult {
    return html`
      <div class="wtc-offline" role="status">
        ${icon("alert", 14)}
        <span>Keine Verbindung zu Home Assistant – angezeigte Daten sind möglicherweise veraltet.</span>
      </div>
    `;
  }

  private renderTop(config: ResolvedCardConfig): TemplateResult {
    const isoWeek = isoWeekNumber(this._weekStart);
    const hasChildren = config.children.length > 0;
    const anyRefreshing = config.children.some(
      (child) => this._states.get(child.id)?.refreshing === true,
    );
    const agenda = this.effectiveAgenda();
    return html`
      <header class="wtc-top">
        <div class="wtc-title-wrap">
          <h2 class="wtc-title">${config.title}</h2>
          <div class="wtc-sub">
            ${icon("calendar", 14)}
            <span>KW ${isoWeek.week}</span>
            <span class="wtc-sub-sep" aria-hidden="true">·</span>
            <span>${formatDateRange(this._weekStart, 5)}</span>
          </div>
        </div>
        <div class="wtc-controls" role="group" aria-label="Wochen- und Tagesnavigation">
          <button
            class="wtc-btn icon-only"
            type="button"
            title="Vorherige Woche"
            aria-label="Vorherige Woche"
            @click=${() => this.shiftWeek(-1)}
          >
            ${icon("chevronLeft", 18)}
          </button>
          <button
            class="wtc-btn today-btn"
            type="button"
            title="Zum heutigen Tag (am Wochenende: nächster Schultag)"
            @click=${() => this.jumpToToday()}
          >
            Heute
          </button>
          <button
            class="wtc-btn icon-only"
            type="button"
            title="Nächste Woche"
            aria-label="Nächste Woche"
            @click=${() => this.shiftWeek(1)}
          >
            ${icon("chevronRight", 18)}
          </button>
          <button
            class="wtc-btn icon-only view-btn"
            type="button"
            title=${agenda ? "Zur Zeitplan-Ansicht wechseln" : "Zur Listenansicht wechseln"}
            aria-label=${agenda ? "Zeitplan-Ansicht anzeigen" : "Listenansicht anzeigen"}
            aria-pressed=${agenda ? "true" : "false"}
            @click=${() => this.toggleAgenda()}
          >
            ${icon(agenda ? "calendar" : "list", 18)}
          </button>
          <button
            class="wtc-btn icon-only refresh-btn ${anyRefreshing ? "spinning" : ""}"
            type="button"
            title="Jetzt aktualisieren"
            aria-label="Jetzt aktualisieren"
            ?disabled=${!hasChildren}
            @click=${() => this.refreshAll()}
          >
            ${icon("refresh", 18)}
          </button>
        </div>
      </header>
    `;
  }

  private renderSetup(): TemplateResult {
    return html`
      <div class="wtc-setup">
        <span class="setup-icon">${icon("calendar", 22)}</span>
        <span class="setup-title">Noch keine Kinder eingerichtet</span>
        <p>
          Öffne den Karten-Editor und füge mindestens ein Kind mit Name und WebUntis-Geräte-ID
          hinzu. Die Geräte-ID findest du in Home Assistant unter Einstellungen → Geräte &amp;
          Dienste → WebUntis, wenn du dort das Gerät öffnest.
        </p>
      </div>
    `;
  }

  private renderContent(config: ResolvedCardConfig): TemplateResult {
    const zone = this.timeZone();
    const views = config.children.map((child) =>
      buildChildDayView(child, this._states.get(child.id), this._selectedDate, config, zone),
    );
    const weekDates = getWeekDates(this._weekStart, 5);
    const summaries = new Map<string, DaySummary>();
    for (const date of weekDates) {
      const dayViews = config.children.map((child) =>
        buildChildDayView(child, this._states.get(child.id), date, config, zone),
      );
      summaries.set(date, summarizeDayViews(dayViews));
    }
    const quiet = views.every((view) => {
      const state = this._states.get(view.child.id);
      const hasEntries = view.lessons.length > 0 || view.notices.length > 0;
      const fatalError = Boolean(view.error && !state?.timetable);
      return !hasEntries && !view.loading && !fatalError;
    });
    const agenda = this.effectiveAgenda();
    const loading = views.some((view) => {
      const state = this._states.get(view.child.id);
      return !state?.timetable && (view.loading || Boolean(state?.refreshing));
    });
    const hasError = views.some((view) => Boolean(view.error));
    const statusText = loading
      ? "Stundenplandaten werden geladen."
      : hasError
        ? "Mindestens ein Stundenplan konnte nicht aktualisiert werden."
        : "Stundenplan ist aktuell.";

    return html`
      ${this.renderDayTabs(weekDates, summaries)}
      ${agenda ? this.renderAgenda(views, config) : this.renderBoard(views, config, quiet)}
      ${quiet ? nothing : this.renderLegend(config)}
      <span class="wtc-sr" role="status" aria-live="polite">${statusText}</span>
    `;
  }

  private renderDayTabs(
    weekDates: string[],
    summaries: Map<string, DaySummary>,
  ): TemplateResult {
    return html`
      <nav class="wtc-days" aria-label="Schultag wählen">
        ${weekDates.map((date) => {
          const index = weekdayIndex(date);
          const selected = date === this._selectedDate;
          const isToday = date === this._today;
          const summary = summaries.get(date);
          const labelParts = [weekdayLongName(index), formatGermanDate(date)];
          if (isToday) {
            labelParts.push("heute");
          }
          if (summary) {
            if (summary.confirmedExams > 0) {
              labelParts.push(
                `${summary.confirmedExams} ${summary.confirmedExams === 1 ? "Prüfung" : "Prüfungen"}`,
              );
            } else if (summary.exams > 0) {
              labelParts.push(`${summary.exams} Prüfungsverdacht`);
            }
            if (summary.changes > 0) {
              labelParts.push(
                `${summary.changes} ${summary.changes === 1 ? "Änderung" : "Änderungen"}`,
              );
            }
            if (summary.errors > 0) {
              labelParts.push("Ladefehler");
            }
            if (summary.holiday) {
              labelParts.push(summary.holiday);
            }
          }
          return html`
            <button
              class="wtc-day ${selected ? "selected" : ""}"
              type="button"
              aria-pressed=${selected ? "true" : "false"}
              aria-label=${labelParts.join(", ")}
              title=${labelParts.join(" · ")}
              @click=${() => this.selectDate(date)}
            >
              <span class="d-name">
                ${weekdayShortName(index)}
                ${isToday ? html`<span class="d-today">Heute</span>` : nothing}
              </span>
              <span class="d-date">${formatGermanShortDate(date)}</span>
              ${summary && (summary.exams > 0 || summary.changes > 0 || summary.holiday || summary.errors > 0)
                ? html`<span class="d-dots" aria-hidden="true">
                    ${summary.exams > 0
                      ? html`<span
                          class="d-dot exam ${summary.confirmedExams === 0 ? "suspected" : ""}"
                        ></span>`
                      : nothing}
                    ${summary.changes > 0 ? html`<span class="d-dot change"></span>` : nothing}
                    ${summary.holiday && summary.exams === 0 && summary.changes === 0
                      ? html`<span class="d-dot holiday"></span>`
                      : nothing}
                    ${summary.errors > 0 ? html`<span class="d-dot error"></span>` : nothing}
                  </span>`
                : nothing}
            </button>
          `;
        })}
      </nav>
    `;
  }

  private renderBoard(
    views: ChildDayView[],
    config: ResolvedCardConfig,
    quiet: boolean,
  ): TemplateResult {
    const entries = quiet ? [] : views.flatMap((view) => [...view.lessons, ...view.notices]);
    const bounds = computeTimelineBounds(entries, {
      fixedStartMinutes: parseTimeString(config.display.timeStart),
      fixedEndMinutes: parseTimeString(config.display.timeEnd),
    });
    const minuteHeight = config.appearance.compact ? COMPACT_MINUTE_HEIGHT : DEFAULT_MINUTE_HEIGHT;
    const bodyHeight = quiet
      ? 112
      : Math.round((bounds.endMinutes - bounds.startMinutes) * minuteHeight);
    const ticks = quiet ? [] : buildTimelineTicks(bounds, minuteHeight);
    const nowTop =
      quiet || !config.display.showCurrentTime
        ? undefined
        : nowLineTop(this._selectedDate, this._today, this._nowMinutes, bounds, minuteHeight);

    return html`
      <div class="wtc-board">
        <div class="wtc-scroller">
          <div class="wtc-canvas">
            <div class="wtc-row wtc-headrow">
              <div class="wtc-corner" aria-hidden="true">Zeit</div>
              ${views.map((view, index) =>
                this.renderChildHeader(view, config, index === 0),
              )}
            </div>
            <div class="wtc-row wtc-body" style=${`height:${bodyHeight}px`}>
              <div class="wtc-axis" aria-hidden="true">
                ${ticks
                  .filter((tick) => tick.label)
                  .map((tick) => {
                    const top = Math.min(Math.max(tick.top, 8), Math.max(8, bodyHeight - 8));
                    return html`<span class="wtc-tick" style=${`top:${top}px`}
                      >${minutesToTime(tick.minute)}</span
                    >`;
                  })}
                ${nowTop !== undefined
                  ? html`<span class="wtc-now-tag" style=${`top:${nowTop}px`}
                      >${minutesToTime(this._nowMinutes)}</span
                    >`
                  : nothing}
              </div>
              ${quiet
                ? nothing
                : html`<div class="wtc-lines" aria-hidden="true">
                    ${ticks.map(
                      (tick) =>
                        html`<div
                          class="wtc-line ${tick.major ? "major" : ""}"
                          style=${`top:${tick.top}px`}
                        ></div>`,
                    )}
                  </div>`}
              ${views.map((view, index) =>
                this.renderColumn(view, config, bounds, minuteHeight, quiet, bodyHeight, index === 0),
              )}
              ${nowTop !== undefined
                ? html`<div class="wtc-nowline" style=${`top:${nowTop}px`} aria-hidden="true"></div>`
                : nothing}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderAgenda(views: ChildDayView[], config: ResolvedCardConfig): TemplateResult {
    return html`
      <div class="wtc-agenda">
        ${views.map((view) => this.renderAgendaColumn(view, config))}
      </div>
    `;
  }

  private renderAgendaColumn(
    view: ChildDayView,
    config: ResolvedCardConfig,
  ): TemplateResult {
    const state = this._states.get(view.child.id);
    const hasTimetable = Boolean(state?.timetable);
    const loading = !hasTimetable && (view.loading || Boolean(state?.refreshing));
    const fatalError = !hasTimetable && Boolean(view.error);
    const entries = buildAgendaEntries(
      view,
      config,
      this._nowMinutes,
      this._selectedDate === this._today,
    );

    let body: TemplateResult;
    if (loading) {
      body = html`<div class="wtc-agenda-state">
        <span class="state-big">Lädt …</span>
      </div>`;
    } else if (fatalError) {
      body = html`<div class="wtc-agenda-state error" role="alert">
        <span class="state-icon">${icon("alert", 16)}</span>
        <span class="state-big">Stundenplan nicht verfügbar</span>
        <span class="state-small">${view.error}</span>
        <button
          class="state-action"
          type="button"
          @click=${() => this.retryChild(view.child.id)}
        >
          Erneut versuchen
        </button>
      </div>`;
    } else if (entries.length === 0) {
      body = html`<div class="wtc-agenda-state">
        <span class="state-icon">${icon("information", 16)}</span>
        <span class="state-big">${view.holiday ?? "Kein Unterricht"}</span>
        <span class="state-small">
          ${view.holiday
            ? "Kein Unterricht eingetragen"
            : "Für diesen Tag sind keine Stunden eingetragen."}
        </span>
      </div>`;
    } else {
      body = html`<div
        class="wtc-agenda-list"
        role="group"
        aria-label="Stundenplan ${view.child.name}, ${formatGermanDate(view.date)}"
      >
        ${entries.map((entry) => this.renderAgendaEntry(entry))}
      </div>`;
    }

    return html`
      <section class="wtc-agenda-panel" aria-label="Stundenplan ${view.child.name}">
        ${this.renderChildHeader(view, config, true)} ${body}
      </section>
    `;
  }

  private renderAgendaEntry(entry: AgendaEntry): TemplateResult {
    const { lesson, presentation, current, next, number } = entry;
    const classes = [
      "wtc-agenda-item",
      presentation.isEvent ? "is-event" : "",
      presentation.isCancelled ? "is-cancelled" : "",
      presentation.isExam ? "is-exam" : "",
      current ? "is-current" : "",
      next ? "is-next" : "",
    ]
      .filter(Boolean)
      .join(" ");
    return html`
      <button
        class=${classes}
        style=${`--c:${presentation.color}`}
        type="button"
        aria-label=${presentation.ariaLabel}
        title=${presentation.tooltip}
        @click=${() => this.openDetail(lesson)}
      >
        <span class="ag-time">
          <span class="ag-start">${minutesToTime(lesson.startMinutes)}</span>
          <span class="ag-end">${minutesToTime(lesson.endMinutes)}</span>
        </span>
        <span class="ag-body">
          <span class="ag-top">
            <span class="ag-subject"
              >${number !== undefined ? `${number}. ` : ""}${lesson.subject}</span
            >
            <span class="blk-badges ag-badges">
              ${current
                ? html`<span class="blk-badge ag-live-badge now">Jetzt</span>`
                : nothing}
              ${next
                ? html`<span class="blk-badge ag-live-badge next">Als Nächstes</span>`
                : nothing}
              ${presentation.badges.map(
                (badge) => html`<span
                  class="blk-badge"
                  style=${`--bc:${badge.color}`}
                  title=${badge.title ?? badge.label}
                  >${badge.label}</span
                >`,
              )}
            </span>
          </span>
          ${this.renderMeta(presentation, "blk-meta ag-meta")}
          ${presentation.detail
            ? html`<span class="ag-detail">${presentation.detail}</span>`
            : nothing}
        </span>
      </button>
    `;
  }

  private renderMeta(
    presentation: LessonPresentation,
    className: string,
  ): TemplateResult | typeof nothing {
    if (presentation.meta.length === 0 && !presentation.originalSubject) {
      return nothing;
    }
    return html`<span class=${className}>
      ${presentation.meta.length > 0
        ? presentation.meta.map(
            (part, index) =>
              html`${index > 0
                  ? html`<span class="meta-sep" aria-hidden="true">·</span>`
                  : nothing}<span class="meta-part"
                  >${part.current ?? "–"}${part.original
                    ? html` <span class="meta-old">statt <s>${part.original}</s></span>`
                    : nothing}</span
                >`,
          )
        : nothing}
      ${presentation.meta.length > 0 && presentation.originalSubject
        ? html`<span class="meta-sep" aria-hidden="true">·</span>`
        : nothing}
      ${presentation.originalSubject
        ? html`<span class="meta-part meta-old"
            >statt <s>${presentation.originalSubject}</s></span
          >`
        : nothing}
    </span>`;
  }

  private renderChildHeader(
    view: ChildDayView,
    config: ResolvedCardConfig,
    first: boolean,
  ): TemplateResult {
    const child = view.child;
    const state = this._states.get(child.id);
    const zone = this.timeZone();
    const accent = child.accent ?? config.appearance.accent;
    const avatar = resolveAvatar(child.avatar, child.name);
    const hasTimetable = Boolean(state?.timetable);
    const loading = !hasTimetable && (view.loading || Boolean(state?.refreshing));

    const headerStyle = `--child-accent:${accent};--child-accent-contrast:${accentContrastColor(
      accent,
    )}`;

    const schoolEnd = view.schoolEndMinutes !== undefined ? minutesToTime(view.schoolEndMinutes) : undefined;
    const live =
      !loading && this._selectedDate === this._today
        ? describeCurrentNext(view.lessons, this._nowMinutes)
        : undefined;

    let subLine: TemplateResult;
    if (loading) {
      subLine = html`<div class="ch-sub muted">Lädt …</div>`;
    } else if (live) {
      const liveTitle = `${live.tooltip}${
        schoolEnd && config.display.showSchoolEnd ? `\nSchulende: ${schoolEnd}` : ""
      }`;
      subLine = html`<div class="ch-sub live" title=${liveTitle}>
        <span class="live-dot" aria-hidden="true"></span>
        <span class="live-text">${live.text}</span>
      </div>`;
    } else if (schoolEnd && config.display.showSchoolEnd) {
      subLine = html`<div class="ch-sub">
        ${icon("clock", 13)}<span>Schulende ${schoolEnd}</span>
      </div>`;
    } else if (view.error && !hasTimetable) {
      subLine = html`<div class="ch-sub muted">Nicht verfügbar</div>`;
    } else if (view.lessonCount > 0) {
      subLine = html`<div class="ch-sub muted">Unterricht</div>`;
    } else {
      subLine = html`<div class="ch-sub muted">Kein Unterricht</div>`;
    }

    const exams: Array<{ lesson: (typeof view.lessons)[number]; exam: ExamInfo }> =
      config.display.showExamIndicators
        ? view.lessons
            .filter((lesson): lesson is (typeof view.lessons)[number] & { exam: ExamInfo } =>
              Boolean(lesson.exam),
            )
            .map((lesson) => ({ lesson, exam: lesson.exam }))
        : [];
    const confirmed = exams.filter((item) => item.exam.confirmed);
    const suspected = exams.filter((item) => !item.exam.confirmed);
    let examBadge: TemplateResult | typeof nothing = nothing;
    if (exams.length > 0) {
      const labelParts: string[] = [];
      if (confirmed.length > 0) {
        labelParts.push(
          confirmed.length === 1 ? "1 Prüfung" : `${confirmed.length} Prüfungen`,
        );
      }
      if (suspected.length > 0) {
        labelParts.push(
          confirmed.length > 0
            ? `${suspected.length}?`
            : suspected.length === 1
              ? "Prüfung?"
              : `${suspected.length} Verdacht`,
        );
      }
      const examTitles = exams.map(({ lesson, exam }) => {
        const kind = exam.confirmed
          ? "bestätigt"
          : `Verdacht (${Math.round(exam.confidence * 100)} %)`;
        return `${lesson.subject}: ${exam.type} (${kind})`;
      });
      examBadge = html`<span
        class="ch-exam ${confirmed.length === 0 ? "suspected" : ""}"
        title=${examTitles.join("\n")}
        >${labelParts.join(" · ")}</span
      >`;
    }

    const updatedAt = view.updatedAt;
    const unassigned = view.unassignedMessages;
    const unassignedTitle = unassigned
      .map((message) => `${message.date ? `${formatGermanShortDate(message.date)} ` : ""}${message.summary}`)
      .join("\n");
    const staleTitle =
      updatedAt !== undefined
        ? `Letzte Aktualisierung fehlgeschlagen: ${view.error ?? "unbekannter Fehler"}. Angezeigt werden die zuletzt erfolgreich geladenen Daten (${formatDateTimeTitle(updatedAt, zone)}).`
        : undefined;

    return html`
      <div
        class="wtc-childhead ${first ? "first" : ""}"
        style=${headerStyle}
        aria-label="Kind: ${child.name}"
      >
        <div class="ch-top">
          <div class="ch-avatar" aria-hidden="true">
            ${avatar.image
              ? html`<img src=${avatar.image} alt="" loading="lazy" />`
              : html`${avatar.text}`}
          </div>
          <div class="ch-id">
            <div class="ch-name">${child.name}</div>
            ${subLine}
          </div>
          ${examBadge}
        </div>
        <div class="ch-meta">
          ${!loading && view.lessonCount > 0
            ? html`<span class="chip" title="Unterrichtsstunden (45 Minuten)">
                ${icon("book", 12)}${view.periodCount} Std.
              </span>`
            : nothing}
          ${!loading && view.changeCount > 0
            ? html`<span
                class="chip changes"
                title="Änderungen, Vertretungen und Entfall"
              >
                ${icon("swap", 12)}${view.changeCount}
                ${view.changeCount === 1 ? "Änderung" : "Änderungen"}
              </span>`
            : nothing}
          ${!loading && unassigned.length > 0
            ? html`<span
                class="chip unassigned"
                title=${`Diesen Kalenderterminen konnte kein Fach zugeordnet werden:\n${unassignedTitle}`}
              >
                ${icon("alert", 12)}${unassigned.length}
                ${unassigned.length === 1 ? "Termin" : "Termine"} ohne Fach
              </span>`
            : nothing}
          ${!loading && view.lessonCount === 0 && hasTimetable ? html`<span class="chip">Frei</span>` : nothing}
          <span class="ch-sync">
            ${view.stale
              ? html`<span class="sync-stale" title=${staleTitle ?? "Veraltete Daten"}>
                  ${icon("alert", 11)}Veraltet
                </span>`
              : nothing}
            ${updatedAt !== undefined
              ? html`<span title=${`Zuletzt erfolgreich geladen: ${formatDateTimeTitle(updatedAt, zone)}`}
                  >Stand ${formatLastUpdate(updatedAt, this._today, zone)}</span
                >`
              : nothing}
            ${view.error
              ? html`<button
                  class="mini-retry"
                  type="button"
                  title="Erneut versuchen"
                  aria-label="Erneut versuchen für ${child.name}"
                  @click=${() => this.retryChild(child.id)}
                >
                  ${icon("refresh", 13)}
                </button>`
              : nothing}
          </span>
        </div>
      </div>
    `;
  }

  private renderColumn(
    view: ChildDayView,
    config: ResolvedCardConfig,
    bounds: TimelineBounds,
    minuteHeight: number,
    quiet: boolean,
    bodyHeight: number,
    first: boolean,
  ): TemplateResult {
    const state = this._states.get(view.child.id);
    const hasTimetable = Boolean(state?.timetable);
    const entries = [...view.lessons, ...view.notices];
    const layout = layoutOverlaps(entries);
    const blockNumbers = new Map<number, number>();
    [...new Set(entries.map((entry) => entry.startMinutes))]
      .sort((a, b) => a - b)
      .forEach((minute, index) => blockNumbers.set(minute, index + 1));

    const loading = !hasTimetable && (view.loading || Boolean(state?.refreshing));
    const fatalError = !hasTimetable && view.error;

    let content: TemplateResult | TemplateResult[];
    if (loading) {
      if (quiet) {
        content = html`<div class="wtc-col-state">
          <span class="state-big">Lädt …</span>
        </div>`;
      } else {
        content = [
          html`<div
            class="wtc-skel"
            style=${`top:${Math.round(bodyHeight * 0.12)}px;height:${Math.min(56, bodyHeight * 0.2)}px`}
          ></div>`,
          html`<div
            class="wtc-skel"
            style=${`top:${Math.round(bodyHeight * 0.36)}px;height:${Math.min(96, bodyHeight * 0.3)}px`}
          ></div>`,
          html`<div
            class="wtc-skel small"
            style=${`top:${Math.round(bodyHeight * 0.72)}px;height:${Math.min(48, bodyHeight * 0.16)}px`}
          ></div>`,
        ];
      }
    } else if (fatalError) {
      content = html`
        <div class="wtc-col-state error" role="alert">
          <span class="state-icon">${icon("alert", 16)}</span>
          <span class="state-big">Stundenplan nicht verfügbar</span>
          <span class="state-small">${view.error}</span>
          <button
            class="state-action"
            type="button"
            @click=${() => this.retryChild(view.child.id)}
          >
            Erneut versuchen
          </button>
        </div>
      `;
    } else if (layout.entries.length === 0) {
      content = html`
        <div class="wtc-col-state">
          <span class="state-icon">${icon("information", 16)}</span>
          <span class="state-big">${view.holiday ?? "Kein Unterricht"}</span>
          <span class="state-small">
            ${view.holiday
              ? "Kein Unterricht eingetragen"
              : "Für diesen Tag sind keine Stunden eingetragen."}
          </span>
        </div>
      `;
    } else {
      content = layout.entries.map((positioned) =>
        this.renderBlock(positioned, config, bounds, minuteHeight, blockNumbers),
      );
    }

    return html`
      <div
        class="wtc-col ${first ? "first" : ""}"
        role="group"
        aria-label="Stundenplan ${view.child.name}, ${formatGermanDate(view.date)}"
      >
        ${content}
      </div>
    `;
  }

  private renderBlock(
    positioned: PositionedEntry,
    config: ResolvedCardConfig,
    bounds: TimelineBounds,
    minuteHeight: number,
    blockNumbers: Map<number, number>,
  ): TemplateResult {
    const { lesson, column, columns } = positioned;
    const presentation = buildLessonPresentation(lesson, config);
    const geometry = blockGeometry(lesson, bounds, minuteHeight, columns, column);
    const height = Math.max(18, Math.round((geometry.height - 2) * 100) / 100);
    const number = config.display.showLessonNumber
      ? blockNumbers.get(lesson.startMinutes)
      : undefined;
    const activeLesson = lesson.kind === "lesson" && lesson.status !== "cancelled";
    const isCurrent =
      this._selectedDate === this._today &&
      activeLesson &&
      lesson.startMinutes <= this._nowMinutes &&
      this._nowMinutes < lesson.endMinutes;
    const progress =
      isCurrent && lesson.endMinutes > lesson.startMinutes
        ? Math.max(
            0,
            Math.min(
              100,
              Math.round(
                ((this._nowMinutes - lesson.startMinutes) /
                  (lesson.endMinutes - lesson.startMinutes)) *
                  100,
              ),
            ),
          )
        : 0;
    const style = [
      `top:${geometry.top}px`,
      `height:${height}px`,
      `left:calc(${geometry.leftPercent}% + 2px)`,
      `width:calc(${geometry.widthPercent}% - 4px)`,
      `--c:${presentation.color}`,
      `--wtc-progress:${progress}%`,
    ].join(";");
    // Very short blocks (for example 45-minute lessons) only have room for
    // the subject/time and badge/meta rows; the detail stays in the tooltip.
    const showDetail = Boolean(presentation.detail) && height >= 56;
    const classes = [
      "wtc-block",
      presentation.isEvent ? "is-event" : "",
      presentation.isCancelled ? "is-cancelled" : "",
      presentation.isExam ? "is-exam" : "",
      isCurrent ? "is-current" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return html`
      <button
        class=${classes}
        style=${style}
        type="button"
        aria-label=${presentation.ariaLabel}
        title=${presentation.tooltip}
        @click=${() => this.openDetail(lesson)}
      >
        <span class="blk-row1">
          <span class="blk-subject">${lesson.subject}</span>
          <span class="blk-time"
            >${number !== undefined ? `${number}. ` : ""}${formatLessonTime(lesson)}</span
          >
        </span>
        <span class="blk-row2">
          ${presentation.badges.length > 0
            ? html`<span class="blk-badges">
                ${presentation.badges.map(
                  (badge) =>
                    html`<span
                      class="blk-badge"
                      style=${`--bc:${badge.color}`}
                      title=${badge.title ?? badge.label}
                      >${badge.label}</span
                    >`,
                )}
              </span>`
            : nothing}
          ${this.renderMeta(presentation, "blk-meta")}
        </span>
        ${showDetail && presentation.detail
          ? html`<span class="blk-row3">
              <span class="blk-detail">${presentation.detail}</span>
            </span>`
          : nothing}
      </button>
    `;
  }

  private renderDetail(config: ResolvedCardConfig): TemplateResult {
    const detail = this._detail;
    if (!detail) {
      return html``;
    }
    const { lesson, childName } = detail;
    const presentation = buildLessonPresentation(lesson, config);
    const model = buildLessonDetail(lesson, presentation, config);
    const dateLabel = `${weekdayLongName(weekdayIndex(lesson.date))}, ${formatGermanDate(lesson.date)}`;
    const periodLabel =
      model.periodCount > 0
        ? ` · ${model.periodCount} ${model.periodCount === 1 ? "Schulstunde" : "Schulstunden"}`
        : "";
    const examColor = config.statusColors.exam;
    return html`
      <dialog
        class="wtc-detail"
        aria-labelledby="wtc-detail-title"
        @close=${this._onDetailClosed}
        @click=${this._onDetailBackdrop}
      >
        <div class="detail-sheet" style=${`--c:${presentation.color}`}>
          <header class="detail-head">
            <div class="detail-who">
              ${childName ? html`<span class="detail-child">${childName}</span>` : nothing}
              <span class="detail-date">${dateLabel}</span>
            </div>
            <button
              class="detail-close"
              type="button"
              aria-label="Details schließen"
              @click=${() => this.closeDetail()}
            >
              ${icon("close", 22)}
            </button>
          </header>
          <div class="detail-body">
            <div class="detail-title-row">
              <h3 class="detail-title" id="wtc-detail-title">${lesson.subject}</h3>
              ${model.badges.length > 0
                ? html`<div class="detail-badges">
                    ${model.badges.map(
                      (badge) =>
                        html`<span class="blk-badge" style=${`--bc:${badge.color}`}
                          >${badge.label}</span
                        >`,
                    )}
                  </div>`
                : nothing}
            </div>
            ${model.originalSubject
              ? html`<div class="detail-subline">statt <s>${model.originalSubject}</s></div>`
              : nothing}
            ${model.subjectShort
              ? html`<div class="detail-subline">Kürzel: ${model.subjectShort}</div>`
              : nothing}
            <div class="detail-time">
              ${icon("clock", 16)}
              <span class="detail-time-range">${model.timeRange}</span>
              <span class="detail-time-meta">${model.durationMinutes} Min.${periodLabel}</span>
            </div>
            <dl class="detail-list">
              ${model.fields.map(
                (field) => html`
                  <div class="detail-row">
                    <dt>${field.label}</dt>
                    <dd>
                      ${field.value}${field.original
                        ? html` <span class="detail-old">statt <s>${field.original}</s></span>`
                        : nothing}
                    </dd>
                  </div>
                `,
              )}
            </dl>
            ${model.exam
              ? html`
                  <section class="detail-section">
                    <h4>${model.exam.confirmed ? "Bestätigte Prüfung" : "Prüfungsverdacht"}</h4>
                    <div class="detail-exam-line">
                      <span class="blk-badge" style=${`--bc:${examColor}`}
                        >${model.exam.confirmed ? "Prüfung" : "Prüfung?"}</span
                      >
                      <span>
                        ${model.exam.type}${model.exam.confirmed
                          ? ""
                          : ` · ${model.exam.confidence} % Konfidenz`}
                      </span>
                    </div>
                    <div class="detail-exam-src">
                      Quelle: ${model.exam.sourceLabel}${model.exam.evidence.length > 0
                        ? ` · ${model.exam.evidence.join(", ")}`
                        : ""}
                    </div>
                  </section>
                `
              : nothing}
            ${model.changes.length > 0
              ? html`
                  <section class="detail-section">
                    <h4>Änderungen</h4>
                    <ul class="detail-bullets">
                      ${model.changes.map((change) => html`<li>${change}</li>`)}
                    </ul>
                  </section>
                `
              : nothing}
            ${model.notes.length > 0
              ? html`
                  <section class="detail-section">
                    <h4>Notizen &amp; Hinweise</h4>
                    ${model.notes.map((note) => html`<p class="detail-note">${note}</p>`)}
                  </section>
                `
              : nothing}
            ${model.rawInfo
              ? html`<div class="detail-raw">WebUntis: ${model.rawInfo}</div>`
              : nothing}
          </div>
          <footer class="detail-foot">
            <button class="detail-done" type="button" @click=${() => this.closeDetail()}>
              Schließen
            </button>
          </footer>
        </div>
      </dialog>
    `;
  }

  private renderLegend(config: ResolvedCardConfig): TemplateResult {
    const colors = config.statusColors;
    const items: Array<{ label: string; color: string }> = [
      { label: "Regulär", color: colors.regular },
      { label: "Vertretung", color: colors.substitution },
      { label: "Geändert", color: colors.modified },
      { label: "Entfall", color: colors.cancelled },
      { label: "Prüfung", color: colors.exam },
    ];
    return html`
      <div class="wtc-legend" aria-label="Legende">
        ${items.map(
          (item) =>
            html`<span class="lg-item"
              ><span class="lg-dot" style=${`--dot:${item.color}`}></span>${item.label}</span
            >`,
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "webuntis-timetable-card": WebuntisTimetableCard;
  }
}
