import type { RawCalendarEvent, RawRestTimetable } from "./types";

export interface HassConnectionLike {
  sendMessagePromise<T = unknown>(message: Record<string, unknown>): Promise<T>;
}

export interface HomeAssistantLike {
  connection?: HassConnectionLike;
  connected?: boolean;
  config?: {
    time_zone?: string;
  };
}

interface ServiceResponseEnvelope<T> {
  response?: T;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === "string" && error.trim()) {
    return error;
  }
  return "Unbekannter Fehler";
}

/** Maps common Home Assistant transport/service errors to actionable German text. */
export function friendlyServiceError(
  error: unknown,
  domain: string,
  service: string,
): string {
  const raw = errorMessage(error);
  const lower = raw.toLowerCase();
  let friendly: string | undefined;
  if (/(not connected|disconnected|connection (?:lost|closed|refused)|websocket)/.test(lower)) {
    friendly = "Home Assistant ist nicht verbunden.";
  } else if (/(service.*not found|service not found|not_found.*service)/.test(lower)) {
    friendly = `Dienst ${domain}.${service} ist nicht verfügbar. Ist die WebUntis-Integration eingerichtet?`;
  } else if (/(entity.*not found|not found.*entity|unable to find entity)/.test(lower)) {
    friendly = "Entität wurde nicht gefunden. Bitte die Entitäts-ID prüfen.";
  } else if (/(device.*not found|not found.*device|unknown device)/.test(lower)) {
    friendly = "WebUntis-Gerät wurde nicht gefunden. Bitte die Geräte-ID prüfen.";
  } else if (/(unauthorized|not authenticated|\b401\b)/.test(lower)) {
    friendly = "Anmeldung bei Home Assistant fehlgeschlagen. Bitte neu anmelden.";
  } else if (/(timeout|timed out)/.test(lower)) {
    friendly = "Zeitüberschreitung bei der Verbindung zu Home Assistant.";
  } else if (/\b500\b|internal server error/.test(lower)) {
    friendly = "Home Assistant meldete einen internen Fehler.";
  }
  return friendly && friendly !== raw ? `${friendly} (${raw})` : raw;
}

export class WebuntisClient {
  constructor(private readonly getHass: () => HomeAssistantLike | undefined) {}

  private async callServiceWithResponse<T>(
    domain: string,
    service: string,
    serviceData: Record<string, unknown>,
    target?: Record<string, unknown>,
  ): Promise<T> {
    const hass = this.getHass();
    const connection = hass?.connection;
    if (!connection || typeof connection.sendMessagePromise !== "function") {
      throw new Error("Home Assistant Verbindung ist nicht verfügbar.");
    }
    if (hass?.connected === false) {
      throw new Error("Home Assistant ist nicht verbunden.");
    }

    const message: Record<string, unknown> = {
      type: "call_service",
      domain,
      service,
      service_data: serviceData,
      return_response: true,
    };
    if (target) {
      message.target = target;
    }

    let rawResult: unknown;
    try {
      rawResult = await connection.sendMessagePromise<unknown>(message);
    } catch (error) {
      throw new Error(friendlyServiceError(error, domain, service));
    }
    if (!isObject(rawResult)) {
      throw new Error("Unerwartete Antwort von Home Assistant.");
    }

    // Home Assistant WebSocket returns { context, response } for response services.
    // Some test transports wrap it under result.response.
    let response: unknown = (rawResult as ServiceResponseEnvelope<T>).response;
    if (response === undefined && isObject(rawResult.result)) {
      response = (rawResult.result as ServiceResponseEnvelope<T>).response;
    }
    if (response === undefined || response === null) {
      throw new Error(`Dienst ${domain}.${service} hat keine Antwort geliefert.`);
    }
    return response as T;
  }

  async fetchTimetable(
    deviceId: string,
    startDate: string,
    endDate: string,
  ): Promise<RawRestTimetable> {
    const response = await this.callServiceWithResponse<unknown>(
      "webuntis",
      "get_rest_timetable",
      {
        device_id: deviceId,
        start: startDate,
        end: endDate,
        raw: true,
      },
    );
    if (!isObject(response) || !Array.isArray(response.days)) {
      const errors = isObject(response) && Array.isArray(response.errors) ? response.errors : [];
      if (errors.length > 0) {
        throw new Error(`WebUntis meldet einen Fehler: ${String(errors[0])}`);
      }
      throw new Error("WebUntis-Antwort enthält keine Stundenplandaten.");
    }
    return response as unknown as RawRestTimetable;
  }

  async fetchMessages(
    entityId: string,
    startDate: string,
    endDate: string,
  ): Promise<RawCalendarEvent[]> {
    const response = await this.callServiceWithResponse<unknown>(
      "calendar",
      "get_events",
      {
        start_date_time: `${startDate} 00:00:00`,
        end_date_time: `${endDate} 23:59:59`,
      },
      { entity_id: entityId },
    );

    if (!isObject(response)) {
      return [];
    }
    const calendarData = response[entityId];
    if (isObject(calendarData) && Array.isArray(calendarData.events)) {
      return calendarData.events as RawCalendarEvent[];
    }
    // A single calendar response can also be returned directly.
    if (Array.isArray(response.events)) {
      return response.events as RawCalendarEvent[];
    }
    return [];
  }
}
