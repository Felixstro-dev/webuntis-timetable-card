// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from "vitest";
import "../src/index";
import "../src/card/editor";
import type { WebuntisTimetableCardEditor } from "../src/card/editor";
import { DEFAULT_STATUS_COLORS } from "../src/config/defaults";
import { DEVICE_IDS } from "./fixtures";

interface EditableLike {
  title: string;
  children: Array<Record<string, unknown>>;
  display: Record<string, unknown>;
  cache: Record<string, unknown>;
  appearance: Record<string, unknown>;
  status_colors: Record<string, string>;
  exam_detection: { keywords: string[]; threshold: number; enabled: boolean };
}

function baseConfig(overrides: Record<string, unknown> = {}) {
  return {
    title: "Unser Plan",
    children: [
      {
        name: "Mia",
        device_id: DEVICE_IDS.mia,
        accent: "#ff8800",
        messages_entity: "calendar.mia_untis_prufungen",
      },
      { name: "Lea", device_id: DEVICE_IDS.lea },
    ],
    display: { start_time: "07:30", end_time: "13:30", show_events: true },
    status_colors: { regular: "#000000" },
    ...overrides,
  };
}

async function mountEditor(config: Record<string, unknown> = baseConfig()) {
  const editor = document.createElement("webuntis-timetable-card-editor");
  editor.setConfig(config);
  editor.hass = {
    states: {
      "calendar.mia_untis_prufungen": {},
      "calendar.jonas_untis_prufungen": {},
      "sensor.not_a_calendar": {},
    },
  };
  document.body.appendChild(editor);
  await editor.updateComplete;
  return editor;
}

function byId<T extends HTMLElement>(editor: WebuntisTimetableCardEditor, id: string): T {
  const element = editor.shadowRoot?.querySelector<T>(`#${id}`);
  if (!element) {
    throw new Error(`Element #${id} not found`);
  }
  return element;
}

function button(editor: WebuntisTimetableCardEditor, label: string): HTMLButtonElement {
  const found = editor.shadowRoot?.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  );
  if (!found) {
    throw new Error(`Button ${label} not found`);
  }
  return found;
}

function textButton(editor: WebuntisTimetableCardEditor, label: string): HTMLButtonElement {
  const found = [...(editor.shadowRoot?.querySelectorAll<HTMLButtonElement>("button") ?? [])].find(
    (candidate) => candidate.textContent?.trim() === label,
  );
  if (!found) {
    throw new Error(`Button with text ${label} not found`);
  }
  return found;
}

function capture(editor: WebuntisTimetableCardEditor): () => EditableLike | undefined {
  let last: EditableLike | undefined;
  editor.addEventListener("config-changed", (event) => {
    last = (event as CustomEvent<{ config: EditableLike }>).detail.config;
  });
  return () => last;
}

function changeInput(element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, value: string): void {
  element.value = value;
  element.dispatchEvent(new Event("change", { bubbles: true }));
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("webuntis-timetable-card-editor in the DOM", () => {
  it("renders all sections, children, calendar suggestions and current values", async () => {
    const editor = await mountEditor();
    const root = editor.shadowRoot;
    expect(root?.querySelectorAll(".child-card")).toHaveLength(2);
    expect(root?.querySelectorAll(".child-card")[0].getAttribute("aria-label")).toBe(
      "Kind 1: Mia",
    );
    expect((byId<HTMLInputElement>(editor, "wtc-title")).value).toBe("Unser Plan");
    expect((byId<HTMLInputElement>(editor, "wtc-start-time")).value).toBe("07:30");
    expect((byId<HTMLInputElement>(editor, "wtc-end-time")).value).toBe("13:30");
    const options = [...(root?.querySelectorAll("#wtc-calendar-entities option") ?? [])].map(
      (option) => option.getAttribute("value"),
    );
    expect(options).toEqual(["calendar.jonas_untis_prufungen", "calendar.mia_untis_prufungen"]);
    expect(root?.querySelectorAll("section[aria-labelledby]").length).toBe(6);
    expect(button(editor, "Mia nach oben verschieben").disabled).toBe(true);
    expect(button(editor, "Lea nach unten verschieben").disabled).toBe(true);
    expect(byId<HTMLInputElement>(editor, "wtc-child-messages-0").getAttribute("list")).toBe(
      "wtc-calendar-entities",
    );
  });

  it("emits config-changed with the updated title", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    changeInput(byId<HTMLInputElement>(editor, "wtc-title"), "Neuer Titel");
    expect(last()?.title).toBe("Neuer Titel");
    await editor.updateComplete;
    expect(byId<HTMLInputElement>(editor, "wtc-title").value).toBe("Neuer Titel");
  });

  it("reorders children with the arrow buttons and keeps their data", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    button(editor, "Mia nach unten verschieben").click();
    expect(last()?.children.map((child) => child.name)).toEqual(["Lea", "Mia"]);
    expect(last()?.children[1].accent).toBe("#ff8800");
    await editor.updateComplete;
    button(editor, "Mia nach oben verschieben").click();
    expect(last()?.children.map((child) => child.name)).toEqual(["Mia", "Lea"]);
  });

  it("adds and removes children", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    textButton(editor, "Kind hinzufügen").click();
    expect(last()?.children).toHaveLength(3);
    expect(last()?.children[2]).toEqual({ name: "Kind 3", device_id: "" });
    await editor.updateComplete;
    button(editor, "Kind 3 entfernen").click();
    expect(last()?.children.map((child) => child.name)).toEqual(["Mia", "Lea"]);
  });

  it("updates child fields, clears optional values and resets accent", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    changeInput(byId<HTMLInputElement>(editor, "wtc-child-name-0"), "  Mia Maria  ");
    expect(last()?.children[0].name).toBe("Mia Maria");
    await editor.updateComplete;
    changeInput(byId<HTMLInputElement>(editor, "wtc-child-messages-0"), "");
    expect(last()?.children[0].messages_entity).toBeUndefined();
    await editor.updateComplete;
    textButton(editor, "Standardfarbe").click();
    expect(last()?.children[0].accent).toBeUndefined();
  });

  it("warns about invalid device ids and unknown calendar entities without blocking edits", async () => {
    const editor = await mountEditor(
      baseConfig({
        children: [
          {
            name: "Mia",
            device_id: "not-a-valid-id",
            messages_entity: "calendar.missing",
          },
        ],
      }),
    );
    const device = byId<HTMLInputElement>(editor, "wtc-child-device-0");
    expect(device.getAttribute("aria-invalid")).toBe("true");
    expect(editor.shadowRoot?.textContent).toContain("32-stellige Hex-ID");
    expect(editor.shadowRoot?.textContent).toContain("nicht in Home Assistant vorhanden");
    const last = capture(editor);
    changeInput(device, DEVICE_IDS.mia);
    expect(last()?.children[0].device_id).toBe(DEVICE_IDS.mia);
    await editor.updateComplete;
    expect(byId<HTMLInputElement>(editor, "wtc-child-device-0").getAttribute("aria-invalid")).toBe(
      "false",
    );
  });

  it("lets the user pick timeline or list view as the default", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    const select = byId<HTMLSelectElement>(editor, "wtc-default-layout");
    expect(select.value).toBe("auto");
    expect([...select.options].map((option) => option.value)).toEqual([
      "auto",
      "timeline",
      "agenda",
    ]);

    changeInput(select, "timeline");
    expect(last()?.display.default_layout).toBe("timeline");
    await editor.updateComplete;
    expect(byId<HTMLSelectElement>(editor, "wtc-default-layout").value).toBe("timeline");

    changeInput(byId<HTMLSelectElement>(editor, "wtc-default-layout"), "agenda");
    expect(last()?.display.default_layout).toBe("agenda");
    await editor.updateComplete;
    expect(byId<HTMLSelectElement>(editor, "wtc-default-layout").value).toBe("agenda");

    changeInput(byId<HTMLSelectElement>(editor, "wtc-default-layout"), "unexpected");
    expect(last()?.display.default_layout).toBe("auto");
  });

  it("edits display time bounds and warns when the range is inverted", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    changeInput(byId<HTMLInputElement>(editor, "wtc-start-time"), "08:00");
    expect(last()?.display.start_time).toBe("08:00");
    await editor.updateComplete;
    changeInput(byId<HTMLInputElement>(editor, "wtc-end-time"), "07:00");
    expect(last()?.display.end_time).toBe("07:00");
    await editor.updateComplete;
    expect(byId<HTMLInputElement>(editor, "wtc-end-time").getAttribute("aria-invalid")).toBe("true");
    expect(editor.shadowRoot?.textContent).toContain(
      "Der späteste Zeitpunkt muss nach dem frühesten liegen",
    );
    changeInput(byId<HTMLInputElement>(editor, "wtc-end-time"), "");
    await editor.updateComplete;
    expect(byId<HTMLInputElement>(editor, "wtc-end-time").getAttribute("aria-invalid")).toBe("false");
  });

  it("updates display toggles and exam detection settings", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    const eventsToggle = [...(editor.shadowRoot?.querySelectorAll<HTMLLabelElement>(".toggle-row") ?? [])].find(
      (label) => label.textContent?.includes("Hinweise & Ereignisse"),
    )?.querySelector<HTMLInputElement>('input[type="checkbox"]');
    expect(eventsToggle?.checked).toBe(true);
    if (eventsToggle) {
      eventsToggle.checked = false;
      eventsToggle.dispatchEvent(new Event("change", { bubbles: true }));
    }
    expect(last()?.display.show_events).toBe(false);
    await editor.updateComplete;

    const keywords = byId<HTMLTextAreaElement>(editor, "wtc-keywords");
    changeInput(keywords, "Klausur, Test\nKlausur");
    expect(last()?.exam_detection.keywords).toEqual(["Klausur", "Test"]);
    await editor.updateComplete;
    changeInput(byId<HTMLTextAreaElement>(editor, "wtc-keywords"), "   ");
    expect(last()?.exam_detection.keywords.length).toBeGreaterThan(5);
  });

  it("resets individual and all status colours to the defaults", async () => {
    const editor = await mountEditor();
    const last = capture(editor);
    expect(textButton(editor, "Alle auf Standard zurücksetzen")).toBeTruthy();
    const resetButtons = [...(editor.shadowRoot?.querySelectorAll<HTMLButtonElement>("button.reset-btn") ?? [])].filter(
      (candidate) => candidate.textContent?.trim() === "↺",
    );
    expect(resetButtons).toHaveLength(1);
    resetButtons[0].click();
    expect(last()?.status_colors.regular).toBe(DEFAULT_STATUS_COLORS.regular);
    await editor.updateComplete;
    expect(
      [...(editor.shadowRoot?.querySelectorAll<HTMLButtonElement>("button") ?? [])].some(
        (candidate) => candidate.textContent?.trim() === "Alle auf Standard zurücksetzen",
      ),
    ).toBe(false);

    const colorInput = editor.shadowRoot?.querySelector<HTMLInputElement>(
      'input[type="color"][aria-label="Geändert"]',
    );
    expect(colorInput).toBeTruthy();
    changeInput(colorInput!, "#123456");
    expect(last()?.status_colors.modified).toBe("#123456");
    await editor.updateComplete;
    textButton(editor, "Alle auf Standard zurücksetzen").click();
    expect(last()?.status_colors).toEqual(DEFAULT_STATUS_COLORS);
  });

  it("resets a customized accent colour and shows the default", async () => {
    const editor = await mountEditor(baseConfig({ appearance: { accent: "#abcdef", theme: "light" } }));
    const last = capture(editor);
    const accentInput = editor.shadowRoot?.querySelector<HTMLInputElement>(
      'input[type="color"][aria-label="Akzentfarbe"]',
    );
    expect(accentInput?.value).toBe("#abcdef");
    expect(editor.shadowRoot?.textContent).toContain("#abcdef");
    textButton(editor, "Standard").click();
    expect(last()?.appearance.accent).toBe("#4a91c4");
  });
});
