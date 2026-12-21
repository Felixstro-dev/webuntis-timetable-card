import { describe, expect, it, vi } from "vitest";
import {
  errorMessage,
  friendlyServiceError,
  WebuntisClient,
  type HomeAssistantLike,
} from "../src/data/webuntis-client";

type Message = Record<string, unknown>;

function fakeHass(handler: (message: Message) => unknown): {
  hass: HomeAssistantLike;
  calls: Message[];
} {
  const calls: Message[] = [];
  const hass: HomeAssistantLike = {
    config: { time_zone: "Europe/Berlin" },
    connection: {
      sendMessagePromise: async <T = unknown>(message: Message): Promise<T> => {
        calls.push(message);
        return (await handler(message)) as T;
      },
    },
  };
  return { hass, calls };
}

describe("WebuntisClient", () => {
  it("calls webuntis.get_rest_timetable with raw: true and returns the timetable", async () => {
    const timetable = { format: 1, days: [{ date: "2026-12-21", gridEntries: [] }] };
    const { hass, calls } = fakeHass(() => ({ response: timetable, context: {} }));
    const client = new WebuntisClient(() => hass);
    const result = await client.fetchTimetable("device-1", "2026-12-21", "2026-12-25");
    expect(result).toEqual(timetable);
    expect(calls).toEqual([
      {
        type: "call_service",
        domain: "webuntis",
        service: "get_rest_timetable",
        service_data: {
          device_id: "device-1",
          start: "2026-12-21",
          end: "2026-12-25",
          raw: true,
        },
        return_response: true,
      },
    ]);
    expect("target" in calls[0]).toBe(false);
  });

  it("unwraps a nested { result: { response } } envelope", async () => {
    const timetable = { format: 1, days: [] };
    const { hass } = fakeHass(() => ({ result: { response: timetable } }));
    const client = new WebuntisClient(() => hass);
    await expect(client.fetchTimetable("d", "2026-12-21", "2026-12-25")).resolves.toEqual(timetable);
  });

  it("throws a helpful error when the connection or response is missing", async () => {
    await expect(new WebuntisClient(() => undefined).fetchTimetable("d", "a", "b")).rejects.toThrow(
      "Home Assistant Verbindung ist nicht verfügbar.",
    );
    await expect(new WebuntisClient(() => ({} as HomeAssistantLike)).fetchTimetable("d", "a", "b")).rejects.toThrow(
      "Home Assistant Verbindung ist nicht verfügbar.",
    );
    const { hass } = fakeHass(() => ({}));
    await expect(new WebuntisClient(() => hass).fetchTimetable("d", "a", "b")).rejects.toThrow(
      "keine Antwort geliefert",
    );
    const { hass: nullResponse } = fakeHass(() => ({ response: null }));
    await expect(new WebuntisClient(() => nullResponse).fetchTimetable("d", "a", "b")).rejects.toThrow(
      "keine Antwort geliefert",
    );
  });

  it("surfaces WebUntis errors when the response has no days", async () => {
    const withErrors = fakeHass(() => ({ response: { errors: ["Bad credentials"] } }));
    await expect(
      new WebuntisClient(() => withErrors.hass).fetchTimetable("d", "a", "b"),
    ).rejects.toThrow("WebUntis meldet einen Fehler: Bad credentials");

    const invalid = fakeHass(() => ({ response: { format: 1 } }));
    await expect(new WebuntisClient(() => invalid.hass).fetchTimetable("d", "a", "b")).rejects.toThrow(
      "WebUntis-Antwort enthält keine Stundenplandaten.",
    );

    const nullEnvelope = fakeHass(() => ({ response: { days: null, errors: [] } }));
    await expect(
      new WebuntisClient(() => nullEnvelope.hass).fetchTimetable("d", "a", "b"),
    ).rejects.toThrow("keine Stundenplandaten");
  });

  it("calls calendar.get_events with the correct target and date range", async () => {
    const events = [
      { start: "2026-12-21T07:45:00+01:00", end: "2026-12-21T09:15:00+01:00", summary: "Mathe" },
    ];
    const { hass, calls } = fakeHass(() => ({
      response: { "calendar.lea_untis_prufungen": { events } },
    }));
    const client = new WebuntisClient(() => hass);
    const result = await client.fetchMessages(
      "calendar.lea_untis_prufungen",
      "2026-12-21",
      "2026-12-25",
    );
    expect(result).toEqual(events);
    expect(calls[0]).toEqual({
      type: "call_service",
      domain: "calendar",
      service: "get_events",
      service_data: {
        start_date_time: "2026-12-21 00:00:00",
        end_date_time: "2026-12-25 23:59:59",
      },
      target: { entity_id: "calendar.lea_untis_prufungen" },
      return_response: true,
    });
  });

  it("returns [] for unknown calendars or unexpected message responses", async () => {
    const unknown = fakeHass(() => ({ response: { "calendar.other": { events: [] } } }));
    await expect(
      new WebuntisClient(() => unknown.hass).fetchMessages("calendar.mine", "2026-12-21", "2026-12-25"),
    ).resolves.toEqual([]);
    const direct = fakeHass(() => ({
      response: { events: [{ summary: "Direkt" }] },
    }));
    await expect(
      new WebuntisClient(() => direct.hass).fetchMessages("calendar.mine", "2026-12-21", "2026-12-25"),
    ).resolves.toEqual([{ summary: "Direkt" }]);
    const nonObject = fakeHass(() => ({ response: "nope" }));
    await expect(
      new WebuntisClient(() => nonObject.hass).fetchMessages("calendar.mine", "2026-12-21", "2026-12-25"),
    ).resolves.toEqual([]);
  });

  it("uses the current hass reference for every call", async () => {
    const first = fakeHass(() => ({ response: { days: [] } }));
    const second = fakeHass(() => ({ response: { days: [{ date: "2026-12-21" }] } }));
    let current: HomeAssistantLike | undefined = first.hass;
    const client = new WebuntisClient(() => current);
    await client.fetchTimetable("d", "a", "b");
    current = second.hass;
    const result = await client.fetchTimetable("d", "a", "b");
    expect(first.calls).toHaveLength(1);
    expect(second.calls).toHaveLength(1);
    expect(result.days).toHaveLength(1);
  });

  it("normalizes error messages", () => {
    expect(errorMessage(new Error("boom"))).toBe("boom");
    expect(errorMessage(" text ")).toBe(" text ");
    expect(errorMessage("")).toBe("Unbekannter Fehler");
    expect(errorMessage(new Error(""))).toBe("Unbekannter Fehler");
    expect(errorMessage(undefined)).toBe("Unbekannter Fehler");
    expect(errorMessage({ message: "custom" })).toBe("Unbekannter Fehler");
  });

  it("propagates transport errors", async () => {
    const hass: HomeAssistantLike = {
      connection: {
        sendMessagePromise: vi.fn(async () => {
          throw new Error("connection lost");
        }),
      },
    };
    await expect(new WebuntisClient(() => hass).fetchTimetable("d", "a", "b")).rejects.toThrow(
      "connection lost",
    );
  });

  it("refuses to call services while Home Assistant is disconnected", async () => {
    const impl = vi.fn(async () => ({ response: { format: 1, days: [] } }));
    const hass: HomeAssistantLike = {
      connected: false,
      connection: {
        sendMessagePromise: impl as unknown as <T = unknown>(
          message: Record<string, unknown>,
        ) => Promise<T>,
      },
    };
    await expect(new WebuntisClient(() => hass).fetchTimetable("d", "a", "b")).rejects.toThrow(
      "Home Assistant ist nicht verbunden.",
    );
    await expect(
      new WebuntisClient(() => hass).fetchMessages("calendar.mia", "2026-12-21", "2026-12-25"),
    ).rejects.toThrow("Home Assistant ist nicht verbunden.");
    expect(impl).not.toHaveBeenCalled();
  });

  it("maps transport and service failures to actionable German messages", async () => {
    expect(friendlyServiceError("Service webuntis.get_rest_timetable not found", "webuntis", "get_rest_timetable")).toBe(
      "Dienst webuntis.get_rest_timetable ist nicht verfügbar. Ist die WebUntis-Integration eingerichtet? (Service webuntis.get_rest_timetable not found)",
    );
    expect(friendlyServiceError(new Error("Entity calendar.x not found"), "calendar", "get_events")).toContain(
      "Entität wurde nicht gefunden",
    );
    expect(friendlyServiceError(new Error("Unknown device abc"), "webuntis", "get_rest_timetable")).toContain(
      "WebUntis-Gerät wurde nicht gefunden",
    );
    expect(friendlyServiceError(new Error("Unauthorized"), "calendar", "get_events")).toContain(
      "Anmeldung bei Home Assistant fehlgeschlagen",
    );
    expect(friendlyServiceError(new Error("Request timed out"), "calendar", "get_events")).toContain(
      "Zeitüberschreitung",
    );
    expect(friendlyServiceError(new Error("500 Internal Server Error"), "calendar", "get_events")).toContain(
      "internen Fehler",
    );
    // Unmatched messages stay untouched and keep their original text.
    expect(friendlyServiceError(new Error("etwas anderes"), "calendar", "get_events")).toBe(
      "etwas anderes",
    );
    expect(friendlyServiceError("", "calendar", "get_events")).toBe("Unbekannter Fehler");
  });

  it("friendly-maps messages errors in fetchMessages", async () => {
    const hass: HomeAssistantLike = {
      connection: {
        sendMessagePromise: vi.fn(async () => {
          throw new Error("Unable to find entity calendar.missing");
        }),
      },
    };
    await expect(
      new WebuntisClient(() => hass).fetchMessages("calendar.missing", "2026-12-21", "2026-12-25"),
    ).rejects.toThrow("Entität wurde nicht gefunden. Bitte die Entitäts-ID prüfen.");
  });
});
