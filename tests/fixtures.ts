import type {
  RawBackEntry,
  RawDay,
  RawGridEntry,
  RawPosition,
  RawResource,
  RawRestTimetable,
} from "../src/data/types";

/**
 * Realistic fixtures modelled after real responses of
 * `webuntis.get_rest_timetable` (raw: true) for the week 2026-12-21..25.
 * Resource positions intentionally vary (teacher in position1, room in
 * position2, ...) because the REST API does not guarantee an order.
 */

let nextPeriodId = 1_600_000;
function periodIds(count = 1): number[] {
  return Array.from({ length: count }, () => nextPeriodId++);
}

function iso(date: string, time: string): string {
  return `${date}T${time}:00.000+01:00`;
}

export function resource(
  type: string,
  longName: string,
  status = "REGULAR",
  shortName?: string,
): RawResource {
  return {
    type,
    status,
    longName,
    shortName: shortName ?? (longName.length > 8 ? longName.slice(0, 5) : longName),
    displayName: longName,
    displayNameLabel: null,
  };
}

export function pos(current?: RawResource | null, removed?: RawResource | null): RawPosition {
  return { current: current ?? null, removed: removed ?? null };
}

export interface ResourceSpec {
  value: string;
  removed?: string;
  status?: "REGULAR" | "ADDED" | "REMOVED";
  short?: string;
}

export interface EntrySpec {
  date: string;
  start: string;
  end: string;
  type?: string;
  status?: string;
  statusDetail?: string | null;
  subject?: ResourceSpec | string;
  teacher?: ResourceSpec | string;
  room?: ResourceSpec | string;
  info?: string;
  classes?: string[];
  notesAll?: string;
  texts?: string[];
  lessonText?: string;
  lessonInfo?: string;
  substitutionText?: string;
  name?: string;
  color?: string;
  ids?: number[];
  moved?: unknown;
}

export function entry(spec: EntrySpec): RawGridEntry {
  const positions: RawPosition[] = [];
  const used = new Set<string>();
  const push = (type: string, value?: ResourceSpec | string): void => {
    if (!value) {
      return;
    }
    used.add(type);
    if (typeof value === "string") {
      positions.push(pos(resource(type, value)));
      return;
    }
    positions.push(
      pos(
        resource(type, value.value, value.status ?? "REGULAR", value.short),
        value.removed ? resource(type, value.removed, "REMOVED") : null,
      ),
    );
  };

  // Deliberately mixed order, like entries returned by WebUntis.
  push("TEACHER", spec.teacher);
  push("SUBJECT", spec.subject);
  push("ROOM", spec.room);
  if (spec.info) {
    push("INFO", spec.info);
  }
  for (const className of spec.classes ?? []) {
    push("CLASS", className);
  }
  void used;

  const raw: RawGridEntry = {
    ids: spec.ids ?? periodIds(),
    duration: { start: iso(spec.date, spec.start), end: iso(spec.date, spec.end) },
    type: spec.type ?? "NORMAL_TEACHING_PERIOD",
    status: spec.status ?? "REGULAR",
    statusDetail: spec.statusDetail ?? null,
    name: spec.name ?? null,
    layoutStartPosition: 0,
    layoutWidth: 1000,
    color: spec.color ?? "4a91c4",
    notesAll: spec.notesAll ?? null,
    icons: [],
    texts: (spec.texts ?? []).map((text) => ({ type: "LESSON_INFO", text })),
    lessonText: spec.lessonText ?? null,
    lessonInfo: spec.lessonInfo ?? null,
    substitutionText: spec.substitutionText ?? "",
    userName: null,
    moved: spec.moved ?? null,
    durationTotal: null,
    link: null,
  };
  positions.forEach((position, index) => {
    (raw as Record<string, unknown>)[`position${index + 1}`] = [position];
  });
  if (positions.length === 0) {
    raw.position1 = null;
  }
  return raw;
}

function holidayBackEntry(shortName: string, longName: string): RawBackEntry {
  return {
    type: "HOLIDAY",
    statusDetail: "NOT_BOOKABLE",
    shortName,
    longName,
    start: "2026-12-23T00:00",
    end: "2026-12-23T23:59:59",
  };
}

function day(date: string, entries: RawGridEntry[], backEntries: RawBackEntry[] = []): RawDay {
  return {
    date,
    resourceType: "CLASS",
    gridEntries: entries,
    backEntries,
    dayEntries: [],
  };
}

/* ---------- Mia (primary school, lots of cancellations + events) ---------- */

export const MIA_RAW: RawRestTimetable = {
  format: 1,
  errors: [],
  days: [
    day("2026-12-21", [
      entry({
        date: "2026-12-21",
        start: "07:45",
        end: "08:30",
        status: "CANCELLED",
        subject: "Deutsch",
        teacher: "Brandt",
      }),
      entry({
        date: "2026-12-21",
        start: "08:35",
        end: "09:20",
        subject: "Sachunterricht",
        teacher: "Brandt",
        room: "Klassenraum 3d",
        ids: periodIds(),
      }),
      entry({
        date: "2026-12-21",
        start: "09:35",
        end: "12:55",
        type: "EVENT",
        status: "CHANGED",
        info: "Weihnachtstheater",
        teacher: "Brandt",
        lessonInfo: "Weihnachtstheater",
        texts: ["Weihnachtstheater"],
      }),
      entry({
        date: "2026-12-21",
        start: "09:35",
        end: "11:05",
        status: "CANCELLED",
        subject: "Englisch",
        teacher: "Braun",
      }),
      entry({
        date: "2026-12-21",
        start: "11:20",
        end: "12:05",
        status: "CANCELLED",
        subject: "Mathematik",
        teacher: "Brandt",
        room: "Klassenraum 3d",
      }),
    ]),
    day("2026-12-22", [
      entry({
        date: "2026-12-22",
        start: "08:35",
        end: "09:20",
        subject: "Mathematik",
        teacher: "Brandt",
        room: "Klassenraum 3d",
      }),
      entry({
        date: "2026-12-22",
        start: "09:35",
        end: "10:20",
        subject: "Deutsch",
        teacher: "Brandt",
        room: "Klassenraum 3d",
      }),
      entry({
        date: "2026-12-22",
        start: "10:20",
        end: "11:05",
        subject: "Bewegung Spiel und Sport",
        teacher: "Beck",
        room: "Sporthalle",
      }),
      entry({
        date: "2026-12-22",
        start: "11:20",
        end: "12:05",
        subject: "Sachunterricht",
        teacher: "Brandt",
        room: "Klassenraum 3d",
      }),
      entry({
        date: "2026-12-22",
        start: "12:10",
        end: "12:55",
        type: "EVENT",
        status: "CHANGED",
        info: "Schulschluss",
        lessonInfo: "Schulschluss",
        texts: ["Schulschluss"],
      }),
      entry({
        date: "2026-12-22",
        start: "12:10",
        end: "12:55",
        status: "CANCELLED",
        subject: "Musik",
        teacher: "Brandt",
        room: "Klassenraum 3d",
      }),
    ]),
    day("2026-12-23", [], [holidayBackEntry("Ferien2", "20.12.2025-20.12.2025")]),
    day("2026-12-24", [], [holidayBackEntry("Ferien2", "20.12.2025-20.12.2025")]),
    day("2026-12-25", [], [holidayBackEntry("Ferien2", "20.12.2025-20.12.2025")]),
  ],
};

/* ---------- Lea (exam, substitution, cancellations, IGL event) ---------- */

export const LEA_RAW: RawRestTimetable = {
  format: 1,
  errors: [],
  days: [
    day("2026-12-21", [
      entry({
        date: "2026-12-21",
        start: "07:45",
        end: "09:15",
        type: "EXAM",
        subject: "Mathematik",
        teacher: "Weber",
        room: "Unterricht",
        lessonInfo: "KA Mathe KA 2",
        texts: ["KA Mathe KA 2"],
        color: "2feecb",
        ids: [1691830, 1691833],
      }),
      entry({
        date: "2026-12-21",
        start: "09:30",
        end: "11:00",
        status: "CHANGED",
        subject: "Physik",
        teacher: { value: "Schulte", removed: "Krüger", status: "ADDED" },
        room: "Physiksaal",
        color: "f6d832",
        ids: [1701871, 1701874],
      }),
      entry({
        date: "2026-12-21",
        start: "11:20",
        end: "12:50",
        status: "CANCELLED",
        subject: "Sport weiblich",
        teacher: "Fischer",
        room: "Raum 101",
        color: "923672",
        ids: [1711267, 1711270],
      }),
      entry({
        date: "2026-12-21",
        start: "13:35",
        end: "15:50",
        subject: { value: "Alltagskultur, Ernährung, Soziales1", short: "AES" },
        teacher: "Meier",
        room: "Küche",
        color: "ff80ff",
        ids: [1739803, 1739806, 1779055],
      }),
    ]),
    day("2026-12-22", [
      entry({
        date: "2026-12-22",
        start: "07:45",
        end: "11:00",
        type: "EVENT",
        status: "CHANGED",
        subject: "Individuelles Gemeinsames Lernen",
        teacher: "Hartmann",
        room: { value: "Biologiesaal 1", status: "ADDED" },
      }),
      entry({
        date: "2026-12-22",
        start: "07:45",
        end: "09:15",
        status: "CANCELLED",
        subject: "Englisch",
        teacher: "Sommer",
        room: "Unterricht",
      }),
      entry({
        date: "2026-12-22",
        start: "09:30",
        end: "11:00",
        status: "CANCELLED",
        subject: "Biologie",
        teacher: "Hartmann",
        room: "Biologiesaal 1",
      }),
      entry({
        date: "2026-12-22",
        start: "11:20",
        end: "12:50",
        status: "CANCELLED",
        subject: "Religion evangelisch",
        teacher: "Sommer",
        room: "Unterricht",
      }),
      entry({
        date: "2026-12-22",
        start: "13:35",
        end: "15:05",
        status: "CANCELLED",
        subject: "Engagement und Verantwortung",
        teacher: "Seidel",
        room: "Unterricht",
      }),
    ]),
    day("2026-12-23", [], [holidayBackEntry("Weihnachten", "Weihnachtsferien")]),
    day("2026-12-24", [], [holidayBackEntry("Weihnachten", "Weihnachtsferien")]),
    day("2026-12-25", [], [holidayBackEntry("Weihnachten", "Weihnachtsferien")]),
  ],
};

/* ---------- Jonas (vocational school, exam, event, broadcast entry) ---------- */

const BROADCAST_CLASSES = ["10a", "10b", "10c"];

export const JONAS_RAW: RawRestTimetable = {
  format: 1,
  errors: [],
  days: [
    day("2026-12-21", [
      entry({
        date: "2026-12-21",
        start: "07:55",
        end: "09:25",
        subject: "Chemie",
        room: "Raum 335",
        teacher: "Wolf",
      }),
      entry({
        date: "2026-12-21",
        start: "09:40",
        end: "11:10",
        subject: "Technik",
        room: "Raum 102",
        teacher: "Lang",
      }),
      entry({
        date: "2026-12-21",
        start: "11:30",
        end: "13:00",
        subject: "Englisch",
        room: "Raum 102",
        teacher: "Neumann",
      }),
      entry({
        date: "2026-12-21",
        start: "13:45",
        end: "15:15",
        subject: "Spanisch N",
        room: "Raum 102",
        teacher: "Berger",
      }),
    ]),
    day("2026-12-22", [
      entry({
        date: "2026-12-22",
        start: "07:55",
        end: "08:40",
        type: "EXAM",
        subject: "Textverarbeitung",
        room: "Raum 102",
        teacher: "Peters",
        lessonInfo: "Abgabe tv",
        texts: ["Abgabe tv"],
      }),
      entry({
        date: "2026-12-22",
        start: "08:40",
        end: "09:25",
        subject: "Textverarbeitung",
        room: "Raum 102",
        teacher: "Peters",
        lessonInfo: "1.Halbjahr",
        texts: ["1.Halbjahr"],
      }),
      entry({
        date: "2026-12-22",
        start: "09:40",
        end: "11:10",
        type: "EVENT",
        status: "CHANGED",
        info: "Klassenlehrerstunde",
        room: { value: "Raum 102", status: "ADDED" },
        classes: ["10a"],
        lessonInfo: "Klassenlehrerstunde",
        texts: ["Klassenlehrerstunde"],
      }),
      entry({
        date: "2026-12-22",
        start: "09:40",
        end: "11:10",
        status: "CANCELLED",
        subject: "Sport",
        room: "Gebäude B",
        teacher: "Vogel",
      }),
      entry({
        date: "2026-12-22",
        start: "11:30",
        end: "23:59",
        type: "EVENT",
        status: "CHANGED",
        info: "Schöne Weihnachten und einen guten Rutsch!",
        classes: BROADCAST_CLASSES,
        lessonInfo: "Schöne Weihnachten und einen guten Rutsch!",
        texts: ["Schöne Weihnachten und einen guten Rutsch!"],
      }),
      entry({
        date: "2026-12-22",
        start: "11:30",
        end: "13:00",
        status: "CANCELLED",
        subject: "Religionslehre",
        room: "Raum 102",
        teacher: "Kaiser",
      }),
    ]),
    day(
      "2026-12-23",
      [
        entry({
          date: "2026-12-23",
          start: "00:00",
          end: "23:59",
          type: "EVENT",
          status: "CHANGED",
          info: "Schöne Weihnachten und einen guten Rutsch!",
          classes: BROADCAST_CLASSES,
          lessonInfo: "Schöne Weihnachten und einen guten Rutsch!",
          texts: ["Schöne Weihnachten und einen guten Rutsch!"],
        }),
      ],
      [holidayBackEntry("Ferien2", "23.12.2026-10.1.2027")],
    ),
    day(
      "2026-12-24",
      [
        entry({
          date: "2026-12-24",
          start: "00:00",
          end: "23:59",
          type: "EVENT",
          status: "CHANGED",
          info: "Schöne Weihnachten und einen guten Rutsch!",
          classes: BROADCAST_CLASSES,
          lessonInfo: "Schöne Weihnachten und einen guten Rutsch!",
          texts: ["Schöne Weihnachten und einen guten Rutsch!"],
        }),
      ],
      [holidayBackEntry("Ferien2", "23.12.2026-10.1.2027")],
    ),
    day(
      "2026-12-25",
      [
        entry({
          date: "2026-12-25",
          start: "00:00",
          end: "23:59",
          type: "EVENT",
          status: "CHANGED",
          info: "Schöne Weihnachten und einen guten Rutsch!",
          classes: BROADCAST_CLASSES,
          lessonInfo: "Schöne Weihnachten und einen guten Rutsch!",
          texts: ["Schöne Weihnachten und einen guten Rutsch!"],
        }),
      ],
      [holidayBackEntry("Ferien2", "23.12.2026-10.1.2027")],
    ),
  ],
};

export const RAW_BY_CHILD: Record<string, RawRestTimetable> = {
  mia: MIA_RAW,
  lea: LEA_RAW,
  jonas: JONAS_RAW,
};

export function cloneRaw<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export const DEVICE_IDS = {
  mia: "0a1b2c3d4e5f60718293a4b5c6d7e8f9",
  lea: "1f2e3d4c5b6a79880716253443526170",
  jonas: "9e8d7c6b5a4938271605142332415060",
} as const;

export const SAMPLE_CALENDAR_EVENTS = [
  {
    start: "2026-12-21T07:45:00+01:00",
    end: "2026-12-21T09:15:00+01:00",
    summary: "Mathematik",
    description: "KA Mathe KA 2",
    location: "Unterricht",
  },
  {
    start: "2026-12-18T11:20:00+01:00",
    end: "2026-12-18T12:50:00+01:00",
    summary: "Deutsch",
    description: "KA D",
    location: "Unterricht",
  },
];
