import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import type { EditableCardConfig } from "../config/schema";
import { toEditableConfig } from "../config/schema";
import { DEFAULT_APPEARANCE_CONFIG, DEFAULT_STATUS_COLORS } from "../config/defaults";
import type { StatusColorConfig } from "../data/types";
import { parseTimeString } from "../data/time";
import { DEFAULT_EXAM_KEYWORDS } from "../detection/exam-detector";
import { icon } from "./icons";

type SectionKey = "display" | "cache" | "appearance" | "exam_detection" | "status_colors";
type ChildDraft = EditableCardConfig["children"][number];
type HassLike = { states?: Record<string, unknown> };

function calendarEntities(hass: unknown): string[] {
  const states = (hass as HassLike | undefined)?.states;
  if (!states || typeof states !== "object") {
    return [];
  }
  return Object.keys(states)
    .filter((entityId) => entityId.startsWith("calendar."))
    .sort((a, b) => a.localeCompare(b));
}

function inputValue(event: Event): string {
  return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
}

function inputChecked(event: Event): boolean {
  return (event.target as HTMLInputElement).checked;
}

function inputNumber(event: Event, fallback: number): number {
  const value = Number(inputValue(event));
  return Number.isFinite(value) ? value : fallback;
}

const editorStyles = css`
  :host {
    display: block;
    color: var(--primary-text-color, #e6ebf0);
    font-family: var(
      --paper-font-body1_-_font-family,
      "Roboto",
      "Inter",
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif
    );
    font-size: 14px;
    line-height: 1.4;
  }

  * {
    box-sizing: border-box;
  }

  .editor {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 2px 0 10px;
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: 11px;
    padding-top: 16px;
    border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.28));
  }

  .section:first-child {
    border-top: none;
    padding-top: 0;
  }

  .section-title {
    margin: 0;
    font-size: 12px;
    font-weight: 750;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .section-hint {
    margin: -4px 0 0;
    font-size: 12px;
    line-height: 1.45;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .grid2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 12px;
  }

  .grid3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px 12px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .field > label,
  .field-label {
    font-size: 12px;
    font-weight: 650;
    color: var(--secondary-text-color, #a9b4bf);
    line-height: 1.3;
  }

  .field input[type="text"],
  .field input[type="number"],
  .field input[type="time"],
  .field select,
  .field textarea {
    width: 100%;
    min-width: 0;
    font: inherit;
    font-size: 13.5px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.42));
    background: var(--secondary-background-color, rgba(127, 127, 127, 0.13));
    color: var(--primary-text-color, #e6ebf0);
    outline: none;
    appearance: auto;
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  .field input[type="text"]:focus-visible,
  .field input[type="number"]:focus-visible,
  .field input[type="time"]:focus-visible,
  .field select:focus-visible,
  .field textarea:focus-visible {
    border-color: var(--primary-color, #4a91c4);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary-color, #4a91c4) 30%, transparent);
  }

  .field input::placeholder,
  .field textarea::placeholder {
    color: var(--secondary-text-color, #9aa6b2);
    opacity: 0.75;
  }

  .field textarea {
    resize: vertical;
    min-height: 92px;
    line-height: 1.45;
    font-family: ui-monospace, "SFMono-Regular", "Roboto Mono", Menlo, Consolas, monospace;
    font-size: 12.5px;
  }

  .field .mono {
    font-family: ui-monospace, "SFMono-Regular", "Roboto Mono", Menlo, Consolas, monospace;
    font-size: 12.5px;
  }

  .help {
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .help.warn {
    color: var(--warning-color, #e8a33d);
  }

  .child-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;
  }

  .icon-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .icon-btn:disabled:hover {
    color: var(--secondary-text-color, #9aa6b2);
    border-color: var(--divider-color, rgba(127, 127, 127, 0.4));
  }

  .icon-btn.danger:hover {
    color: var(--error-color, #ff6b6b);
    border-color: currentColor;
  }

  .icon-btn.move:hover {
    color: var(--primary-text-color, #e6ebf0);
    border-color: var(--primary-text-color, #e6ebf0);
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .toggle-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 12px;
  }

  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 10px;
    border-radius: 9px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.28));
    background: color-mix(in srgb, var(--primary-text-color, #888) 3%, transparent);
    cursor: pointer;
    min-width: 0;
  }

  .toggle-row input[type="checkbox"] {
    width: 18px;
    height: 18px;
    flex: 0 0 auto;
    accent-color: var(--primary-color, #4a91c4);
    cursor: pointer;
    margin: 0;
  }

  .toggle-text {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .toggle-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--primary-text-color, #e6ebf0);
  }

  .toggle-hint {
    font-size: 11px;
    line-height: 1.35;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .child-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .child-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: 12px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.34));
    background: color-mix(in srgb, var(--primary-text-color, #888) 4%, transparent);
  }

  .child-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .child-title {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--primary-text-color, #e6ebf0);
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .child-title .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex: 0 0 auto;
    background: var(--child-dot, var(--primary-color, #4a91c4));
  }

  .icon-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    flex: 0 0 auto;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
    background: transparent;
    color: var(--secondary-text-color, #9aa6b2);
    cursor: pointer;
    padding: 0;
  }

  .icon-btn:hover {
    color: var(--error-color, #ff6b6b);
    border-color: currentColor;
  }

  .add-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    align-self: flex-start;
    height: 34px;
    padding: 0 12px;
    border-radius: 9px;
    border: 1px solid var(--primary-color, #4a91c4);
    background: transparent;
    color: var(--primary-color, #4a91c4);
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
  }

  .add-btn:hover {
    background: color-mix(in srgb, var(--primary-color, #4a91c4) 12%, transparent);
  }

  .add-btn svg,
  .icon-btn svg {
    width: 16px;
    height: 16px;
    flex: 0 0 auto;
  }

  .color-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .color-field .field-label {
    display: block;
  }

  .color-control {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .color-control input[type="color"] {
    width: 38px;
    height: 32px;
    flex: 0 0 auto;
    padding: 2px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.42));
    background: transparent;
    cursor: pointer;
  }

  .color-code {
    font-family: ui-monospace, "SFMono-Regular", "Roboto Mono", Menlo, Consolas, monospace;
    font-size: 12px;
    color: var(--secondary-text-color, #9aa6b2);
    white-space: nowrap;
  }

  .reset-btn {
    appearance: none;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
    background: transparent;
    color: var(--secondary-text-color, #9aa6b2);
    height: 28px;
    padding: 0 9px;
    border-radius: 7px;
    font: inherit;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }

  .reset-btn:hover {
    color: var(--primary-text-color, #e6ebf0);
    border-color: var(--primary-text-color, #e6ebf0);
  }

  .range-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .range-row input[type="range"] {
    flex: 1 1 auto;
    min-width: 0;
    accent-color: var(--primary-color, #4a91c4);
  }

  .range-value {
    flex: 0 0 auto;
    min-width: 44px;
    text-align: right;
    font-size: 12.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--primary-text-color, #e6ebf0);
  }

  .empty-children {
    padding: 12px;
    border-radius: 10px;
    border: 1px dashed var(--divider-color, rgba(127, 127, 127, 0.42));
    font-size: 12.5px;
    color: var(--secondary-text-color, #9aa6b2);
  }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: 2px solid var(--primary-color, #4a91c4);
    outline-offset: 2px;
  }

  @media (max-width: 560px) {
    .grid2,
    .grid3,
    .toggle-grid {
      grid-template-columns: 1fr;
    }
  }
`;

export class WebuntisTimetableCardEditor extends LitElement {
  static override styles = editorStyles;

  private _config?: EditableCardConfig;
  private _hass?: unknown;

  set hass(value: unknown) {
    this._hass = value;
    this.requestUpdate();
  }

  get hass(): unknown {
    return this._hass;
  }

  setConfig(config: unknown): void {
    this._config = toEditableConfig(config);
    this.requestUpdate();
  }

  /* ---------- Config mutation helpers ---------- */

  private cloneConfig(): EditableCardConfig {
    const config = this._config;
    if (!config) {
      throw new Error("Editor wurde ohne Konfiguration geöffnet.");
    }
    return {
      type: config.type,
      title: config.title,
      children: config.children.map((child) => ({ ...child })),
      display: { ...config.display },
      cache: { ...config.cache },
      appearance: { ...config.appearance },
      exam_detection: {
        ...config.exam_detection,
        keywords: [...config.exam_detection.keywords],
      },
      status_colors: { ...config.status_colors },
    };
  }

  private commit(next: EditableCardConfig): void {
    this._config = next;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: next },
        bubbles: true,
        composed: true,
      }),
    );
    this.requestUpdate();
  }

  private updateTitle(event: Event): void {
    const draft = this.cloneConfig();
    draft.title = inputValue(event);
    this.commit(draft);
  }

  private patchSection<K extends SectionKey>(
    section: K,
    patch: Partial<EditableCardConfig[K]>,
  ): void {
    const draft = this.cloneConfig();
    draft[section] = { ...draft[section], ...patch } as EditableCardConfig[K];
    this.commit(draft);
  }

  private updateChild(index: number, patch: Partial<ChildDraft>): void {
    const draft = this.cloneConfig();
    const child = draft.children[index];
    if (!child) {
      return;
    }
    const next: ChildDraft = { ...child, ...patch };
    (["avatar", "accent", "messages_entity"] as const).forEach((key) => {
      const value = next[key];
      if (typeof value === "string" && value.trim() === "") {
        delete next[key];
      }
    });
    if (typeof next.name === "string") {
      next.name = next.name.trim();
    }
    if (typeof next.device_id === "string") {
      next.device_id = next.device_id.trim();
    }
    draft.children[index] = next;
    this.commit(draft);
  }

  private addChild(): void {
    const draft = this.cloneConfig();
    draft.children.push({
      name: `Kind ${draft.children.length + 1}`,
      device_id: "",
    });
    this.commit(draft);
  }

  private removeChildAt(index: number): void {
    const draft = this.cloneConfig();
    draft.children.splice(index, 1);
    this.commit(draft);
  }

  private moveChild(index: number, delta: -1 | 1): void {
    const draft = this.cloneConfig();
    const target = index + delta;
    if (target < 0 || target >= draft.children.length) {
      return;
    }
    const [child] = draft.children.splice(index, 1);
    draft.children.splice(target, 0, child);
    this.commit(draft);
  }

  private resetStatusColors(): void {
    this.patchSection("status_colors", { ...DEFAULT_STATUS_COLORS });
  }

  private resetStatusColor(key: keyof StatusColorConfig): void {
    this.patchSection("status_colors", { [key]: DEFAULT_STATUS_COLORS[key] });
  }

  private resetAccent(): void {
    this.patchSection("appearance", { accent: DEFAULT_APPEARANCE_CONFIG.accent });
  }

  private updateKeywords(event: Event): void {
    const parsed = inputValue(event)
      .split(/[\n,;]+/)
      .map((keyword) => keyword.trim())
      .filter(Boolean);
    this.patchSection("exam_detection", {
      keywords: parsed.length > 0 ? Array.from(new Set(parsed)) : [...DEFAULT_EXAM_KEYWORDS],
    });
  }

  /* ---------- Render helpers ---------- */

  private renderToggle(
    label: string,
    hint: string,
    checked: boolean,
    onChange: (event: Event) => void,
  ): TemplateResult {
    return html`
      <label class="toggle-row">
        <span class="toggle-text">
          <span class="toggle-label">${label}</span>
          ${hint ? html`<span class="toggle-hint">${hint}</span>` : nothing}
        </span>
        <input type="checkbox" .checked=${checked} @change=${onChange} />
      </label>
    `;
  }

  private renderColorField(
    label: string,
    value: string,
    onChange: (event: Event) => void,
    onReset?: () => void,
  ): TemplateResult {
    return html`
      <div class="color-field">
        <span class="field-label">${label}</span>
        <div class="color-control">
          <input
            type="color"
            aria-label=${label}
            .value=${value}
            @change=${onChange}
          />
          <span class="color-code">${value}</span>
          ${onReset
            ? html`<button
                class="reset-btn"
                type="button"
                title="${label} auf Standardfarbe zurücksetzen"
                aria-label="${label} auf Standardfarbe zurücksetzen"
                @click=${onReset}
              >
                ↺
              </button>`
            : nothing}
        </div>
      </div>
    `;
  }

  private renderChild(
    child: ChildDraft,
    index: number,
    count: number,
    fallbackAccent: string,
    calendarIds: string[],
  ): TemplateResult {
    const accent = child.accent ?? fallbackAccent;
    const label = child.name || `Kind ${index + 1}`;
    const deviceId = (child.device_id ?? "").trim();
    const deviceIdWarning =
      deviceId.length > 0 && !/^[0-9a-f]{32}$/i.test(deviceId)
        ? "Erwartet wird eine 32-stellige Hex-ID ohne Leerzeichen. Bitte prüfen."
        : "";
    const calendarKnown =
      calendarIds.length === 0 ||
      !child.messages_entity ||
      calendarIds.includes(child.messages_entity);
    return html`
      <div
        class="child-card"
        role="group"
        aria-label="Kind ${index + 1}: ${label}"
      >
        <div class="child-head">
          <span class="child-title">
            <span class="dot" style=${`--child-dot:${accent}`}></span>
            ${label}
          </span>
          <span class="child-actions">
            <button
              class="icon-btn move"
              type="button"
              title="Nach oben verschieben"
              aria-label="${label} nach oben verschieben"
              ?disabled=${index === 0}
              @click=${() => this.moveChild(index, -1)}
            >
              ${icon("arrowUp", 16)}
            </button>
            <button
              class="icon-btn move"
              type="button"
              title="Nach unten verschieben"
              aria-label="${label} nach unten verschieben"
              ?disabled=${index === count - 1}
              @click=${() => this.moveChild(index, 1)}
            >
              ${icon("arrowDown", 16)}
            </button>
            <button
              class="icon-btn danger"
              type="button"
              title="Kind entfernen"
              aria-label="${label} entfernen"
              @click=${() => this.removeChildAt(index)}
            >
              ${icon("close", 16)}
            </button>
          </span>
        </div>

        <div class="grid2">
          <div class="field">
            <label for=${`wtc-child-name-${index}`}>Name</label>
            <input
              id=${`wtc-child-name-${index}`}
              type="text"
              placeholder="z. B. Mia"
              autocomplete="off"
              .value=${child.name ?? ""}
              @change=${(event: Event) => this.updateChild(index, { name: inputValue(event) })}
            />
          </div>
          <div class="field">
            <label for=${`wtc-child-device-${index}`}>WebUntis-Geräte-ID</label>
            <input
              id=${`wtc-child-device-${index}`}
              class="mono"
              type="text"
              placeholder="z. B. 0a1b2c3d4e5f60718293a4b5c6d7e8f9"
              spellcheck="false"
              autocomplete="off"
              aria-invalid=${deviceIdWarning ? "true" : "false"}
              aria-describedby=${deviceIdWarning ? `wtc-child-device-help-${index}` : nothing}
              .value=${child.device_id ?? ""}
              @change=${(event: Event) =>
                this.updateChild(index, { device_id: inputValue(event) })}
            />
            ${deviceIdWarning
              ? html`<span
                  class="help warn"
                  id=${`wtc-child-device-help-${index}`}
                  role="status"
                >
                  ${deviceIdWarning}
                </span>`
              : nothing}
          </div>
          <div class="field">
            <label for=${`wtc-child-avatar-${index}`}>Avatar (URL oder Emoji/Kürzel)</label>
            <input
              id=${`wtc-child-avatar-${index}`}
              type="text"
              placeholder="z. B. /local/mia.png oder E"
              autocomplete="off"
              .value=${child.avatar ?? ""}
              @change=${(event: Event) => this.updateChild(index, { avatar: inputValue(event) })}
            />
          </div>
          <div class="field">
            <label for=${`wtc-child-messages-${index}`}>Mitteilungskalender (optional)</label>
            <input
              id=${`wtc-child-messages-${index}`}
              class="mono"
              type="text"
              list="wtc-calendar-entities"
              placeholder="calendar.mia_untis_prufungen"
              spellcheck="false"
              autocomplete="off"
              aria-describedby=${!calendarKnown ? `wtc-child-calendar-help-${index}` : nothing}
              .value=${child.messages_entity ?? ""}
              @change=${(event: Event) =>
                this.updateChild(index, { messages_entity: inputValue(event) })}
            />
            ${!calendarKnown
              ? html`<span
                  class="help warn"
                  id=${`wtc-child-calendar-help-${index}`}
                  role="status"
                >
                  Diese Entität ist aktuell nicht in Home Assistant vorhanden.
                </span>`
              : nothing}
          </div>
        </div>

        <div class="field">
          <span class="field-label">Akzentfarbe</span>
          <div class="color-control">
            <input
              type="color"
              aria-label="Akzentfarbe für ${label}"
              .value=${accent}
              @change=${(event: Event) =>
                this.updateChild(index, { accent: inputValue(event) })}
            />
            <span class="color-code">${child.accent ? child.accent : "Standard"}</span>
            ${child.accent
              ? html`<button
                  class="reset-btn"
                  type="button"
                  aria-label="Akzentfarbe für ${label} auf Standard zurücksetzen"
                  @click=${() => this.updateChild(index, { accent: "" })}
                >
                  Standardfarbe
                </button>`
              : nothing}
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- Render ---------- */

  protected override render(): TemplateResult {
    const config = this._config;
    if (!config) {
      return html``;
    }
    const f = config;
    const calendarIds = calendarEntities(this._hass);
    const startMinutes = parseTimeString(f.display.start_time);
    const endMinutes = parseTimeString(f.display.end_time);
    const invalidRange =
      startMinutes !== undefined && endMinutes !== undefined && endMinutes <= startMinutes;
    const statusColorsCustomized = (
      Object.keys(DEFAULT_STATUS_COLORS) as Array<keyof StatusColorConfig>
    ).some((key) => f.status_colors[key] !== DEFAULT_STATUS_COLORS[key]);

    return html`
      <div class="editor">
        <datalist id="wtc-calendar-entities">
          ${calendarIds.map((entityId) => html`<option value=${entityId}></option>`)}
        </datalist>
        <section class="section" aria-labelledby="wtc-sec-general">
          <h3 class="section-title" id="wtc-sec-general">Allgemein</h3>
          <div class="grid2">
            <div class="field">
              <label for="wtc-title">Titel</label>
              <input
                id="wtc-title"
                type="text"
                placeholder="Familien-Stundenplan"
                .value=${f.title}
                @change=${(event: Event) => this.updateTitle(event)}
              />
            </div>
            <div class="field">
              <label for="wtc-theme">Design</label>
              <select
                id="wtc-theme"
                @change=${(event: Event) =>
                  this.patchSection("appearance", {
                    theme: inputValue(event) === "light" ? "light" : "dark",
                  })}
              >
                <option value="dark" ?selected=${f.appearance.theme === "dark"}>Dunkel</option>
                <option value="light" ?selected=${f.appearance.theme === "light"}>Hell</option>
              </select>
            </div>
          </div>
          <div class="grid2">
            <div class="field">
              <span class="field-label">Akzentfarbe</span>
              <div class="color-control">
                <input
                  type="color"
                  aria-label="Akzentfarbe"
                  .value=${f.appearance.accent}
                  @change=${(event: Event) =>
                    this.patchSection("appearance", { accent: inputValue(event) })}
                />
                <span class="color-code">${f.appearance.accent}</span>
                ${f.appearance.accent !== DEFAULT_APPEARANCE_CONFIG.accent
                  ? html`<button
                      class="reset-btn"
                      type="button"
                      @click=${() => this.resetAccent()}
                    >
                      Standard
                    </button>`
                  : nothing}
              </div>
            </div>
            <div class="toggle-grid">
              ${this.renderToggle(
                "Hoher Kontrast",
                "Kräftigere Farben und Linien",
                f.appearance.high_contrast,
                (event: Event) =>
                  this.patchSection("appearance", { high_contrast: inputChecked(event) }),
              )}
              ${this.renderToggle(
                "Kompakt",
                "Engere Zeitachse und Spalten",
                f.appearance.compact,
                (event: Event) =>
                  this.patchSection("appearance", { compact: inputChecked(event) }),
              )}
            </div>
          </div>
        </section>

        <section class="section" aria-labelledby="wtc-sec-children">
          <h3 class="section-title" id="wtc-sec-children">Kinder</h3>
          <p class="section-hint">
            Jedes Kind wird über seine WebUntis-Geräte-ID geladen. Die ID steht in Home Assistant
            unter Einstellungen → Geräte &amp; Dienste → WebUntis. Mit den Pfeilen lässt sich die
            Reihenfolge der Spalten ändern.
          </p>
          ${f.children.length === 0
            ? html`<div class="empty-children">
                Noch keine Kinder hinzugefügt. Füge mindestens ein Kind hinzu, damit der
                Stundenplan geladen wird.
              </div>`
            : html`<div class="child-list">
                ${f.children.map((child, index) =>
                  this.renderChild(
                    child,
                    index,
                    f.children.length,
                    f.appearance.accent,
                    calendarIds,
                  ),
                )}
              </div>`}
          <button class="add-btn" type="button" @click=${() => this.addChild()}>
            ${icon("plus", 16)} Kind hinzufügen
          </button>
        </section>

        <section class="section" aria-labelledby="wtc-sec-display">
          <h3 class="section-title" id="wtc-sec-display">Anzeige</h3>
          <div class="grid2">
            <div class="field">
              <label for="wtc-default-view">Starttag beim Öffnen</label>
              <select
                id="wtc-default-view"
                @change=${(event: Event) =>
                  this.patchSection("display", {
                    default_view: inputValue(event) === "week" ? "week" : "today",
                  })}
              >
                <option value="today" ?selected=${f.display.default_view === "today"}>
                  Heutiger Tag
                </option>
                <option value="week" ?selected=${f.display.default_view === "week"}>
                  Wochenstart (Montag)
                </option>
              </select>
              <span class="help">
                Am Wochenende öffnet die Karte immer die kommende Schulwoche.
              </span>
            </div>
            <div class="field">
              <label for="wtc-default-layout">Standard-Ansicht</label>
              <select
                id="wtc-default-layout"
                @change=${(event: Event) => {
                  const value = inputValue(event);
                  this.patchSection("display", {
                    default_layout:
                      value === "timeline" || value === "agenda" ? value : "auto",
                  });
                }}
              >
                <option value="auto" ?selected=${f.display.default_layout === "auto"}>
                  Automatisch (Smartphone: Liste, sonst Zeitplan)
                </option>
                <option value="timeline" ?selected=${f.display.default_layout === "timeline"}>
                  Zeitplan (Zeitachse)
                </option>
                <option value="agenda" ?selected=${f.display.default_layout === "agenda"}>
                  Listenansicht
                </option>
              </select>
              <span class="help">
                Gilt beim Öffnen der Karte. Über die Ansichts-Schaltfläche im Kopfbereich
                lässt sich jederzeit umschalten.
              </span>
            </div>
          </div>
          <div class="grid2">
            <div class="field">
              <label for="wtc-start-time">Frühester Zeitpunkt (optional)</label>
              <input
                id="wtc-start-time"
                type="time"
                step="300"
                .value=${f.display.start_time}
                aria-invalid=${invalidRange ? "true" : "false"}
                @change=${(event: Event) =>
                  this.patchSection("display", { start_time: inputValue(event) })}
              />
            </div>
            <div class="field">
              <label for="wtc-end-time">Spätester Zeitpunkt (optional)</label>
              <input
                id="wtc-end-time"
                type="time"
                step="300"
                .value=${f.display.end_time}
                aria-invalid=${invalidRange ? "true" : "false"}
                @change=${(event: Event) =>
                  this.patchSection("display", { end_time: inputValue(event) })}
              />
            </div>
          </div>
          <span class=${`help ${invalidRange ? "warn" : ""}`} role=${invalidRange ? "alert" : nothing}>
            ${invalidRange
              ? "Der späteste Zeitpunkt muss nach dem frühesten liegen. Die Zeitachse nutzt sonst automatisch den sichtbaren Zeitraum."
              : "Leer lassen berechnet den Zeitraum automatisch aus den sichtbaren Stunden. Ein fester Zeitraum erweitert die Achse bei Bedarf."}
          </span>
          <div class="toggle-grid">
            ${this.renderToggle(
              "Lehrkraft anzeigen",
              "Name unter dem Fach",
              f.display.show_teacher,
              (event: Event) =>
                this.patchSection("display", { show_teacher: inputChecked(event) }),
            )}
            ${this.renderToggle(
              "Raum anzeigen",
              "Raum unter dem Fach",
              f.display.show_room,
              (event: Event) => this.patchSection("display", { show_room: inputChecked(event) }),
            )}
            ${this.renderToggle(
              "Aktuelle Uhrzeit",
              "Linie und laufende Stunde im heutigen Plan",
              f.display.show_current_time,
              (event: Event) =>
                this.patchSection("display", { show_current_time: inputChecked(event) }),
            )}
            ${this.renderToggle(
              "Schulende anzeigen",
              "Im Kopf jeder Kinderspalte",
              f.display.show_school_end,
              (event: Event) =>
                this.patchSection("display", { show_school_end: inputChecked(event) }),
            )}
            ${this.renderToggle(
              "Prüfungshinweise",
              "Bestätigte und vermutete Prüfungen",
              f.display.show_exam_indicators,
              (event: Event) =>
                this.patchSection("display", { show_exam_indicators: inputChecked(event) }),
            )}
            ${this.renderToggle(
              "Blocknummern",
              "Laufende Nummer je Zeitblock vor der Uhrzeit",
              f.display.show_lesson_number,
              (event: Event) =>
                this.patchSection("display", { show_lesson_number: inputChecked(event) }),
            )}
            ${this.renderToggle(
              "Hinweise & Ereignisse",
              "z. B. Schulschluss oder Klassenlehrerstunde",
              f.display.show_events,
              (event: Event) =>
                this.patchSection("display", { show_events: inputChecked(event) }),
            )}
          </div>
        </section>

        <section class="section" aria-labelledby="wtc-sec-exam">
          <h3 class="section-title" id="wtc-sec-exam">Prüfungserkennung</h3>
          ${this.renderToggle(
            "Prüfungserkennung aktiv",
            "Erkennt Prüfungen anhand von WebUntis-Daten und Schlüsselwörtern",
            f.exam_detection.enabled,
            (event: Event) =>
              this.patchSection("exam_detection", { enabled: inputChecked(event) }),
          )}
          <div class="field">
            <label for="wtc-threshold">
              Mindest-Konfidenz für vermutete Prüfungen:
              <span class="range-value">${Math.round(f.exam_detection.threshold * 100)} %</span>
            </label>
            <div class="range-row">
              <input
                id="wtc-threshold"
                type="range"
                min="0.1"
                max="0.95"
                step="0.05"
                .value=${String(f.exam_detection.threshold)}
                @change=${(event: Event) =>
                  this.patchSection("exam_detection", {
                    threshold: inputNumber(event, f.exam_detection.threshold),
                  })}
              />
              <span class="range-value">${Math.round(f.exam_detection.threshold * 100)} %</span>
            </div>
            <span class="help">
              Als „bestätigt“ gelten nur Prüfungen, die WebUntis selbst als Prüfung kennzeichnet.
              Alles andere bleibt ein Verdacht („Prüfung?“).
            </span>
          </div>
          <div class="field">
            <label for="wtc-keywords">Schlüsselwörter (eins pro Zeile oder mit Komma getrennt)</label>
            <textarea
              id="wtc-keywords"
              rows="6"
              spellcheck="false"
              .value=${f.exam_detection.keywords.join("\n")}
              @change=${(event: Event) => this.updateKeywords(event)}
            ></textarea>
            <span class="help">
              Groß-/Kleinschreibung spielt keine Rolle. Leer lassen setzt die Standardliste
              (Klassenarbeit, Klausur, Test, KA, Exam, …) zurück.
            </span>
          </div>
        </section>

        <section class="section" aria-labelledby="wtc-sec-cache">
          <h3 class="section-title" id="wtc-sec-cache">Cache &amp; Aktualisierung</h3>
          <div class="grid3">
            <div class="field">
              <label for="wtc-tt-timetable">Stundenplan-Cache (Sek.)</label>
              <input
                id="wtc-tt-timetable"
                type="number"
                min="10"
                max="86400"
                step="10"
                .value=${String(f.cache.timetable_ttl)}
                @change=${(event: Event) =>
                  this.patchSection("cache", {
                    timetable_ttl: inputNumber(event, f.cache.timetable_ttl),
                  })}
              />
            </div>
            <div class="field">
              <label for="wtc-tt-messages">Mitteilungs-Cache (Sek.)</label>
              <input
                id="wtc-tt-messages"
                type="number"
                min="10"
                max="86400"
                step="10"
                .value=${String(f.cache.messages_ttl)}
                @change=${(event: Event) =>
                  this.patchSection("cache", {
                    messages_ttl: inputNumber(event, f.cache.messages_ttl),
                  })}
              />
            </div>
            <div class="field">
              <label for="wtc-refresh">Prüfintervall (Sek.)</label>
              <input
                id="wtc-refresh"
                type="number"
                min="15"
                max="3600"
                step="5"
                .value=${String(f.cache.refresh_interval)}
                @change=${(event: Event) =>
                  this.patchSection("cache", {
                    refresh_interval: inputNumber(event, f.cache.refresh_interval),
                  })}
              />
            </div>
          </div>
          <span class="help">
            Die Karte lädt nur neu, wenn der Cache abgelaufen ist, und zeigt bei Fehlern weiter die
            zuletzt erfolgreich geladenen Daten als „Veraltet“ an.
          </span>
        </section>

        <section class="section" aria-labelledby="wtc-sec-colors">
          <div class="section-head">
            <h3 class="section-title" id="wtc-sec-colors">Statusfarben</h3>
            ${statusColorsCustomized
              ? html`<button class="reset-btn" type="button" @click=${() => this.resetStatusColors()}>
                  Alle auf Standard zurücksetzen
                </button>`
              : nothing}
          </div>
          <div class="grid3">
            ${this.renderColorField(
              "Regulär",
              f.status_colors.regular,
              (event: Event) =>
                this.patchSection("status_colors", { regular: inputValue(event) }),
              f.status_colors.regular !== DEFAULT_STATUS_COLORS.regular
                ? () => this.resetStatusColor("regular")
                : undefined,
            )}
            ${this.renderColorField(
              "Vertretung",
              f.status_colors.substitution,
              (event: Event) =>
                this.patchSection("status_colors", { substitution: inputValue(event) }),
              f.status_colors.substitution !== DEFAULT_STATUS_COLORS.substitution
                ? () => this.resetStatusColor("substitution")
                : undefined,
            )}
            ${this.renderColorField(
              "Geändert",
              f.status_colors.modified,
              (event: Event) =>
                this.patchSection("status_colors", { modified: inputValue(event) }),
              f.status_colors.modified !== DEFAULT_STATUS_COLORS.modified
                ? () => this.resetStatusColor("modified")
                : undefined,
            )}
            ${this.renderColorField(
              "Entfall",
              f.status_colors.cancelled,
              (event: Event) =>
                this.patchSection("status_colors", { cancelled: inputValue(event) }),
              f.status_colors.cancelled !== DEFAULT_STATUS_COLORS.cancelled
                ? () => this.resetStatusColor("cancelled")
                : undefined,
            )}
            ${this.renderColorField(
              "Prüfung",
              f.status_colors.exam,
              (event: Event) =>
                this.patchSection("status_colors", { exam: inputValue(event) }),
              f.status_colors.exam !== DEFAULT_STATUS_COLORS.exam
                ? () => this.resetStatusColor("exam")
                : undefined,
            )}
          </div>
          <span class="help">
            Die Farben werden für Status-Badges, Rahmen und Zeitblöcke verwendet. Einzelne
            Farben lassen sich über die Zurücksetzen-Schaltfläche wiederherstellen.
          </span>
        </section>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "webuntis-timetable-card-editor": WebuntisTimetableCardEditor;
  }
}
