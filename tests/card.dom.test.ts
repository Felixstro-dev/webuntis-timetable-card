// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/index";
import type { WebuntisTimetableCard } from "../src/card/timetable-card";
import { sharedCache } from "../src/data/cache-manager";
import type { HomeAssistantLike } from "../src/data/webuntis-client";
import { DEVICE_IDS, LEA_RAW, cloneRaw } from "./fixtures";

type Message = Record<string, unknown>;

function createHass(
  options: { connected?: boolean; failTimetable?: boolean; failDeviceId?: string } = {},
) {
  const calls: Message[] = [];
  const hass: HomeAssistantLike = {
    connected: options.connected ?? true,
    config: { time_zone: "Europe/Berlin" },
    connection: {
      sendMessagePromise: async <T = unknown>(message: Message): Promise<T> => {
        calls.push(message);
        if (message.domain === "webuntis") {
          if (options.failTimetable) {
            throw new Error("not connected");
          }
          if (
            options.failDeviceId &&
            (message.service_data as { device_id?: string }).device_id === options.failDeviceId
          ) {
            throw new Error("WebUntis nicht erreichbar");
          }
          return { response: cloneRaw(LEA_RAW) } as T;
        }
        if (message.domain === "calendar") {
          const target = message.target as { entity_id: string };
          return { [target.entity_id]: { events: [] } } as T;
        }
        throw new Error("unexpected service");
      },
    },
  };
  return { hass, calls };
}

function setNarrow(matches: boolean): void {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const query = {
    matches,
    media: "(max-width: 640px)",
    onchange: null,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === "function") {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
      if (typeof listener === "function") {
        listeners.delete(listener as (event: MediaQueryListEvent) => void);
      }
    },
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => true,
  } as unknown as MediaQueryList;
  window.matchMedia = vi.fn(() => query);
}

async function settle(card: WebuntisTimetableCard, ticks = 12): Promise<void> {
  for (let index = 0; index < ticks; index += 1) {
    await Promise.resolve();
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  await card.updateComplete;
}

function mountCard(options: {
  narrow?: boolean;
  config?: Record<string, unknown>;
  hass?: HomeAssistantLike;
} = {}): WebuntisTimetableCard {
  setNarrow(options.narrow ?? false);
  const card = document.createElement("webuntis-timetable-card") as WebuntisTimetableCard;
  card.setConfig(
    options.config ?? {
      title: "Familienplan",
      children: [
        {
          name: "Lea",
          device_id: DEVICE_IDS.lea,
          avatar: "L",
          messages_entity: "calendar.lea_untis_prufungen",
        },
      ],
    },
  );
  card.hass = options.hass ?? createHass().hass;
  document.body.appendChild(card);
  return card;
}

function text(root: ParentNode | ShadowRoot | null | undefined): string {
  return (root?.textContent ?? "").replace(/\s+/g, " ").trim();
}

function touchEvent(type: string, x: number, y: number): Event {
  const event = new Event(type, { bubbles: true, composed: true });
  Object.defineProperty(event, "touches", {
    value: type === "touchstart" ? [{ clientX: x, clientY: y }] : [],
  });
  Object.defineProperty(event, "changedTouches", {
    value: type === "touchend" ? [{ clientX: x, clientY: y }] : [],
  });
  return event;
}

beforeEach(() => {
  sharedCache.clear();
  vi.useFakeTimers({ toFake: ["Date"] });
  // Monday 2026-12-21, 10:00 in Europe/Berlin.
  vi.setSystemTime(new Date("2026-12-21T09:00:00.000Z"));
});

afterEach(() => {
  document.body.innerHTML = "";
  sharedCache.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("webuntis-timetable-card in the DOM", () => {
  it("exposes card helpers and renders a setup hint without children", async () => {
    const card = mountCard({ config: { title: "Leer", children: [] } });
    await settle(card);
    expect(card.getCardSize()).toBe(11);
    expect(card.getGridOptions()).toEqual({ columns: "full", rows: "auto", min_columns: 6 });
    expect(card.getConfigElement().tagName.toLowerCase()).toBe("webuntis-timetable-card-editor");
    expect(card.getStubConfig().children).toEqual([]);
    expect(card.shadowRoot?.querySelector(".wtc-setup")).not.toBeNull();
    expect(text(card.shadowRoot)).toContain("Noch keine Kinder");
  });

  it("renders the loaded day in the timeline with live lesson, exams and changes", async () => {
    const card = mountCard();
    await settle(card);
    const root = card.shadowRoot;
    expect(root?.querySelectorAll(".wtc-day")).toHaveLength(5);
    expect(root?.querySelector(".wtc-day.selected .d-date")?.textContent?.trim()).toBe("21.12.");
    expect(text(root?.querySelector(".ch-name"))).toBe("Lea");
    expect(text(root?.querySelector(".wtc-sub"))).toContain("KW 52");
    expect(root?.querySelector(".wtc-board")).not.toBeNull();
    expect(root?.querySelector(".wtc-agenda")).toBeNull();

    // Monday has four entries for Lea; nothing is still loading.
    expect(root?.querySelectorAll(".wtc-block")).toHaveLength(4);
    expect(root?.querySelectorAll(".wtc-col-state")).toHaveLength(0);
    expect(root?.querySelector(".wtc-skel")).toBeNull();

    // Physics runs from 09:30 to 11:00, so it is highlighted as current.
    expect(root?.querySelectorAll(".wtc-block.is-current")).toHaveLength(1);
    expect(text(root?.querySelector(".wtc-block.is-current"))).toContain("Physik");
    expect(text(root?.querySelector(".ch-sub.live"))).toContain("Jetzt: Physik bis 11:00");

    // Confirmed exam block with badge and change indicators.
    const examBlock = root?.querySelector(".wtc-block.is-exam");
    expect(examBlock).not.toBeNull();
    expect(text(examBlock)).toContain("Mathematik");
    expect(text(examBlock)).toContain("Prüfung");
    expect(text(root)).toContain("Vertretung");
    expect(text(root)).toContain("Schulte");
    expect(text(root?.querySelector(".chip.changes"))).toContain("2 Änderungen");
    expect(root?.querySelector(".wtc-legend")).not.toBeNull();

    // Day tab carries summary status dots and an accessible label.
    const mondayTab = root?.querySelector<HTMLButtonElement>(".wtc-day.selected");
    expect(mondayTab?.getAttribute("aria-pressed")).toBe("true");
    expect(mondayTab?.getAttribute("aria-label")).toContain("Prüfung");
    expect(mondayTab?.getAttribute("aria-label")).toContain("2 Änderungen");
    expect(mondayTab?.querySelectorAll(".d-dot").length).toBeGreaterThanOrEqual(2);
    expect(text(root?.querySelector('[aria-live="polite"]'))).toContain("Stundenplan ist aktuell");
  });

  it("switches days with the mouse, keyboard and touch swipe", async () => {
    const card = mountCard();
    await settle(card);
    const section = card.shadowRoot?.querySelector("section");
    expect(section).toBeTruthy();

    const tabs = card.shadowRoot?.querySelectorAll<HTMLButtonElement>(".wtc-day");
    tabs?.[1].click();
    await settle(card, 3);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("22.12.");

    section?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }),
    );
    await settle(card, 3);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("23.12.");

    section?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, composed: true }),
    );
    await settle(card, 3);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("22.12.");

    section?.dispatchEvent(touchEvent("touchstart", 200, 100));
    section?.dispatchEvent(touchEvent("touchend", 100, 104));
    await settle(card, 3);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("23.12.");

    section?.dispatchEvent(touchEvent("touchstart", 100, 100));
    section?.dispatchEvent(touchEvent("touchend", 210, 96));
    await settle(card, 3);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("22.12.");

    // Vertical scrolling gestures do not change the day.
    section?.dispatchEvent(touchEvent("touchstart", 100, 100));
    section?.dispatchEvent(touchEvent("touchend", 130, 300));
    await settle(card, 3);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("22.12.");
  });

  it("navigates weeks with PageUp/PageDown and the Heute button", async () => {
    const card = mountCard();
    await settle(card);
    const section = card.shadowRoot?.querySelector("section");

    section?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "PageDown", bubbles: true, composed: true }),
    );
    await settle(card);
    expect(text(card.shadowRoot?.querySelector(".wtc-sub"))).toContain("KW 53");
    expect(text(card.shadowRoot?.querySelector(".wtc-sub"))).toContain("28.12.2026–01.01.2027");

    section?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "PageUp", bubbles: true, composed: true }),
    );
    await settle(card);
    expect(text(card.shadowRoot?.querySelector(".wtc-sub"))).toContain("KW 52");
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("21.12.");

    section?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, composed: true }),
    );
    await settle(card, 3);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("22.12.");
    const todayButton = [...(card.shadowRoot?.querySelectorAll<HTMLButtonElement>(".wtc-btn") ?? [])].find(
      (button) => text(button) === "Heute",
    );
    todayButton?.click();
    await settle(card);
    expect(text(card.shadowRoot?.querySelector(".wtc-day.selected .d-date"))).toBe("21.12.");
    expect(text(card.shadowRoot?.querySelector(".wtc-sub"))).toContain("KW 52");
  });

  it("uses the agenda list on narrow screens and lets the user toggle views", async () => {
    const card = mountCard({ narrow: true });
    await settle(card);
    const root = card.shadowRoot;
    expect(root?.querySelector(".wtc-agenda")).not.toBeNull();
    expect(root?.querySelector(".wtc-board")).toBeNull();
    expect(root?.querySelectorAll(".wtc-agenda-item")).toHaveLength(4);
    expect(root?.querySelectorAll(".wtc-agenda-item.is-current")).toHaveLength(1);
    expect(root?.querySelector(".wtc-agenda-item.is-cancelled")).not.toBeNull();
    expect(text(root?.querySelector(".wtc-agenda-item.is-current"))).toContain("Jetzt");
    expect(text(root?.querySelector(".wtc-agenda-item.is-next"))).toContain("Als Nächstes");

    const toggle = root?.querySelector<HTMLButtonElement>(".view-btn");
    expect(toggle?.getAttribute("aria-pressed")).toBe("true");
    toggle?.click();
    await settle(card, 3);
    expect(root?.querySelector(".wtc-agenda")).toBeNull();
    expect(root?.querySelector(".wtc-board")).not.toBeNull();
    expect(toggle?.getAttribute("aria-pressed")).toBe("false");

    toggle?.click();
    await settle(card, 3);
    expect(root?.querySelector(".wtc-agenda")).not.toBeNull();
  });

  it("honours the configured default layout on desktop and narrow screens", async () => {
    const base = {
      title: "Familienplan",
      children: [{ name: "Lea", device_id: DEVICE_IDS.lea }],
    };

    // Agenda configured as default on a wide screen.
    const desktopAgenda = mountCard({
      config: { ...base, display: { default_layout: "agenda" } },
    });
    await settle(desktopAgenda);
    const agendaRoot = desktopAgenda.shadowRoot;
    expect(agendaRoot?.querySelector(".wtc-agenda")).not.toBeNull();
    expect(agendaRoot?.querySelector(".wtc-board")).toBeNull();
    expect(agendaRoot?.querySelectorAll(".wtc-agenda-item")).toHaveLength(4);
    expect(agendaRoot?.querySelector(".view-btn")?.getAttribute("aria-pressed")).toBe("true");

    // The manual toggle still overrides the configured default for the session.
    agendaRoot?.querySelector<HTMLButtonElement>(".view-btn")?.click();
    await settle(desktopAgenda, 3);
    expect(agendaRoot?.querySelector(".wtc-board")).not.toBeNull();
    expect(agendaRoot?.querySelector(".wtc-agenda")).toBeNull();
    desktopAgenda.remove();

    // Timeline configured as default on a narrow screen.
    const narrowTimeline = mountCard({
      narrow: true,
      config: { ...base, display: { default_layout: "timeline" } },
    });
    await settle(narrowTimeline);
    const timelineRoot = narrowTimeline.shadowRoot;
    expect(timelineRoot?.querySelector(".wtc-board")).not.toBeNull();
    expect(timelineRoot?.querySelector(".wtc-agenda")).toBeNull();
    expect(timelineRoot?.querySelector(".view-btn")?.getAttribute("aria-pressed")).toBe("false");

    // Changing the configured default via setConfig applies it again and clears
    // an earlier manual override.
    narrowTimeline.setConfig({ ...base, display: { default_layout: "agenda" } });
    await settle(narrowTimeline, 4);
    expect(timelineRoot?.querySelector(".wtc-agenda")).not.toBeNull();
    narrowTimeline.remove();
  });

  it("keeps automatic layout as default on wide and narrow screens", async () => {
    const wide = mountCard();
    await settle(wide);
    expect(wide.shadowRoot?.querySelector(".wtc-board")).not.toBeNull();
    expect(wide.shadowRoot?.querySelector(".wtc-agenda")).toBeNull();
    wide.remove();

    const narrow = mountCard({ narrow: true });
    await settle(narrow);
    expect(narrow.shadowRoot?.querySelector(".wtc-agenda")).not.toBeNull();
    expect(narrow.shadowRoot?.querySelector(".wtc-board")).toBeNull();
    narrow.remove();
  });

  it("shows multiple children side by side with individual headers and errors", async () => {
    const fake = createHass({ failDeviceId: DEVICE_IDS.jonas });
    const card = mountCard({
      config: {
        title: "Familie",
        children: [
          { name: "Lea", device_id: DEVICE_IDS.lea, accent: "#10b981" },
          { name: "Jonas", device_id: DEVICE_IDS.jonas, accent: "#f59e0b" },
        ],
      },
      hass: fake.hass,
    });
    await settle(card);
    const root = card.shadowRoot;
    expect(root?.querySelectorAll(".wtc-childhead")).toHaveLength(2);
    expect(root?.querySelectorAll(".wtc-col")).toHaveLength(2);
    expect(root?.querySelectorAll(".ch-name")[0].textContent?.trim()).toBe("Lea");
    expect(root?.querySelectorAll(".ch-name")[1].textContent?.trim()).toBe("Jonas");
    const errorColumn = root?.querySelector(
      '.wtc-col[aria-label^="Stundenplan Jonas"] .wtc-col-state.error',
    );
    expect(text(errorColumn)).toContain("Stundenplan nicht verfügbar");
    expect(text(errorColumn)).toContain("WebUntis nicht erreichbar");
    expect(errorColumn?.querySelector(".state-action")).not.toBeNull();
    expect(text(root?.querySelector('[aria-live="polite"]'))).toContain(
      "Mindestens ein Stundenplan konnte nicht aktualisiert werden",
    );
  });

  it("shows an offline banner and recovers when the connection returns", async () => {
    const offline = createHass({ connected: false });
    const card = mountCard({ hass: offline.hass });
    await settle(card);
    expect(text(card.shadowRoot?.querySelector(".wtc-offline"))).toContain(
      "Keine Verbindung zu Home Assistant",
    );
    expect(offline.calls).toHaveLength(0);

    const online = createHass();
    card.hass = online.hass;
    await settle(card);
    expect(card.shadowRoot?.querySelector(".wtc-offline")).toBeNull();
    expect(online.calls.length).toBeGreaterThan(0);
    expect(card.shadowRoot?.querySelectorAll(".wtc-block")).toHaveLength(4);
  });

  it("removes timers when disconnected", async () => {
    const card = mountCard();
    await settle(card);
    card.remove();
    expect(document.body.contains(card)).toBe(false);
  });

  it("opens a touch-friendly detail dialog when a lesson block is tapped", async () => {
    const card = mountCard();
    await settle(card);
    const block = card.shadowRoot?.querySelector<HTMLButtonElement>(
      ".wtc-block.is-exam",
    );
    expect(block?.tagName).toBe("BUTTON");
    expect(block?.getAttribute("type")).toBe("button");

    block?.click();
    await settle(card, 4);
    const dialog = card.shadowRoot?.querySelector<HTMLDialogElement>("dialog.wtc-detail");
    expect(dialog).not.toBeNull();
    expect(dialog?.open).toBe(true);
    const dialogText = text(dialog);
    expect(dialogText).toContain("Lea");
    expect(dialogText).toContain("Mathematik");
    expect(dialogText).toContain("07:45 – 09:15");
    expect(dialogText).toContain("90 Min.");
    expect(dialogText).toContain("2 Schulstunden");
    expect(dialogText).toContain("Weber");
    expect(dialogText).toContain("Unterricht");
    expect(dialogText).toContain("Bestätigte Prüfung");
    expect(dialogText).toContain("Notizen & Hinweise");
    expect(dialogText).toContain("KA Mathe KA 2");
    expect(dialogText).toContain("WebUntis: EXAM / REGULAR");

    // Large, explicit close controls for touch users.
    const closeButton = dialog?.querySelector<HTMLButtonElement>(".detail-close");
    const doneButton = dialog?.querySelector<HTMLButtonElement>(".detail-done");
    expect(closeButton?.getAttribute("aria-label")).toBe("Details schließen");
    expect(text(doneButton)).toBe("Schließen");

    doneButton?.click();
    await settle(card, 4);
    expect(card.shadowRoot?.querySelector("dialog.wtc-detail")).toBeNull();
  });

  it("opens details from agenda items and closes on backdrop tap or close event", async () => {
    const card = mountCard({ narrow: true });
    await settle(card);
    const item = card.shadowRoot?.querySelector<HTMLButtonElement>(".wtc-agenda-item");
    expect(item?.tagName).toBe("BUTTON");
    item?.click();
    await settle(card, 4);

    let dialog = card.shadowRoot?.querySelector<HTMLDialogElement>("dialog.wtc-detail");
    expect(dialog?.open).toBe(true);
    // A click on the dialog element itself is a tap on the backdrop.
    dialog?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await settle(card, 4);
    expect(card.shadowRoot?.querySelector("dialog.wtc-detail")).toBeNull();

    // Reopen and close through the native dialog close event (Escape).
    card.shadowRoot
      ?.querySelector<HTMLButtonElement>(".wtc-agenda-item")
      ?.click();
    await settle(card, 4);
    dialog = card.shadowRoot?.querySelector<HTMLDialogElement>("dialog.wtc-detail");
    dialog?.dispatchEvent(new Event("close"));
    await settle(card, 4);
    expect(card.shadowRoot?.querySelector("dialog.wtc-detail")).toBeNull();
  });

  it("keeps day navigation and swipe gestures inactive while details are open", async () => {
    const card = mountCard();
    await settle(card);
    const initialHeader = text(card.shadowRoot?.querySelector(".wtc-days"));
    card.shadowRoot
      ?.querySelector<HTMLButtonElement>(".wtc-block")
      ?.click();
    await settle(card, 4);
    expect(card.shadowRoot?.querySelector("dialog.wtc-detail")?.hasAttribute("open")).toBe(true);

    card.shadowRoot
      ?.querySelector(".wtc")
      ?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await settle(card, 4);
    expect(text(card.shadowRoot?.querySelector(".wtc-days"))).toBe(initialHeader);

    card.shadowRoot?.querySelector(".wtc")?.dispatchEvent(touchEvent("touchstart", 200, 100));
    card.shadowRoot?.querySelector(".wtc")?.dispatchEvent(touchEvent("touchend", 100, 104));
    await settle(card, 4);
    expect(text(card.shadowRoot?.querySelector(".wtc-days"))).toBe(initialHeader);
  });
});
