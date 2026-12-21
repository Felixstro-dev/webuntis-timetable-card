import type {
  ExamDetectionConfig,
  ExamInfo,
  IncomingMessage,
  Lesson,
} from "../data/types";
import { zonedIsoToWallClock } from "../data/time";

export const DEFAULT_EXAM_KEYWORDS: string[] = [
  "Klassenarbeit",
  "Schulaufgabe",
  "Klausur",
  "Prüfung",
  "Pruefung",
  "Lernzielkontrolle",
  "Vokabeltest",
  "Test",
  "Arbeit",
  "KA",
  "Examen",
  "Exam",
  "Quiz",
  "written test",
  "oral exam",
];

interface KeywordDefinition {
  label: string;
  regex: RegExp;
  score: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const BUILTIN_KEYWORDS: Record<string, Omit<KeywordDefinition, "regex"> & { source: string; flags: string }> = {
  klassenarbeit: {
    label: "Klassenarbeit",
    score: 0.95,
    source: "\\bklassenarbeit(?:en)?\\b",
    flags: "i",
  },
  schulaufgabe: {
    label: "Schulaufgabe",
    score: 0.95,
    source: "\\bschulaufgabe(?:n)?\\b",
    flags: "i",
  },
  klausur: {
    label: "Klausur",
    score: 0.95,
    source: "\\bklausur(?:en)?\\b",
    flags: "i",
  },
  prüfung: {
    label: "Prüfung",
    score: 0.95,
    source: "\\bprüfung(?:en)?\\b",
    flags: "i",
  },
  pruefung: {
    label: "Prüfung",
    score: 0.95,
    source: "\\bpruefung(?:en)?\\b",
    flags: "i",
  },
  lernzielkontrolle: {
    label: "Lernzielkontrolle",
    score: 0.95,
    source: "\\blernzielkontrolle(?:n)?\\b",
    flags: "i",
  },
  vokabeltest: {
    label: "Vokabeltest",
    score: 0.95,
    source: "\\bvokabeltest(?:s)?\\b",
    flags: "i",
  },
  test: {
    label: "Test",
    score: 0.65,
    source: "\\btest(?:s)?\\b",
    flags: "i",
  },
  arbeit: {
    label: "Arbeit",
    score: 0.65,
    source:
      "(?<!haus)(?<!gruppen)(?<!partner)(?<!projekt)(?<!klassen)(?<!zusammen)(?<!dokumentations)\\barbeit(?:en)?\\b",
    flags: "i",
  },
  ka: {
    label: "KA",
    score: 0.7,
    source: "\\bka\\b",
    flags: "i",
  },
  examen: {
    label: "Examen",
    score: 0.9,
    source: "\\bexamen(?:es)?\\b",
    flags: "i",
  },
  exam: {
    label: "Exam",
    score: 0.9,
    source: "\\bexam(?:s|ination)?\\b",
    flags: "i",
  },
  quiz: {
    label: "Quiz",
    score: 0.6,
    source: "\\bquiz(?:zes)?\\b",
    flags: "i",
  },
  "written test": {
    label: "Written test",
    score: 0.8,
    source: "\\bwritten\\s+test\\b",
    flags: "i",
  },
  "oral exam": {
    label: "Oral exam",
    score: 0.85,
    source: "\\boral\\s+exam\\b",
    flags: "i",
  },
};

const CONTEXT_RE =
  /\b(thema|kapitel|unit|lektion|stoff|lernstoff|seiten|nr\.?|nummer|thema:|chapter|pages?)\b/i;

export interface ExamTextDetection {
  matched: boolean;
  label: string;
  confidence: number;
  evidence: string[];
}

function buildDefinitions(keywords: string[]): KeywordDefinition[] {
  const seen = new Set<string>();
  const definitions: KeywordDefinition[] = [];

  for (const rawKeyword of keywords) {
    const keyword = rawKeyword.trim();
    if (!keyword) {
      continue;
    }
    const key = keyword.toLocaleLowerCase("de-DE");
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);

    const builtin = BUILTIN_KEYWORDS[key];
    if (builtin) {
      definitions.push({
        label: builtin.label,
        score: builtin.score,
        regex: new RegExp(builtin.source, builtin.flags),
      });
      continue;
    }

    const parts = keyword.split(/\s+/).map(escapeRegex);
    definitions.push({
      label: keyword,
      score: 0.75,
      regex: new RegExp(`\\b${parts.join("\\s+")}\\b`, "i"),
    });
  }

  return definitions;
}

/** Detects exam-related wording in a single text. Confirmation stays separate. */
export function detectExamText(
  text: string | undefined | null,
  options: Pick<ExamDetectionConfig, "keywords"> = { keywords: DEFAULT_EXAM_KEYWORDS },
): ExamTextDetection {
  const cleanText = (text ?? "").replace(/\s+/g, " ").trim();
  if (!cleanText) {
    return { matched: false, label: "", confidence: 0, evidence: [] };
  }

  const definitions = buildDefinitions(
    options.keywords && options.keywords.length ? options.keywords : DEFAULT_EXAM_KEYWORDS,
  );
  const matches = definitions.filter((definition) => definition.regex.test(cleanText));
  if (matches.length === 0) {
    return { matched: false, label: "", confidence: 0, evidence: [] };
  }

  const strongest = [...matches].sort((a, b) => b.score - a.score)[0];
  let confidence = strongest.score;
  if (CONTEXT_RE.test(cleanText)) {
    confidence += 0.08;
  }
  if (matches.length > 1) {
    confidence += 0.03 * Math.min(matches.length - 1, 3);
  }
  confidence = Math.min(0.98, Math.round(confidence * 100) / 100);

  return {
    matched: true,
    label: strongest.label,
    confidence,
    evidence: matches.map((match) => match.label),
  };
}

export function detectLessonExam(
  lesson: Lesson,
  config: ExamDetectionConfig,
): ExamInfo | undefined {
  if (!config.enabled) {
    return undefined;
  }

  const confirmedFromWebuntis = (lesson.rawType ?? "").toUpperCase() === "EXAM";
  if (lesson.kind !== "lesson" && !confirmedFromWebuntis) {
    return undefined;
  }

  const texts = lesson.notes.filter((note) => note.trim().length > 0);
  const results = texts
    .map((text) => detectExamText(text, { keywords: config.keywords }))
    .filter((result) => result.matched);

  if (confirmedFromWebuntis) {
    const best = results.sort((a, b) => b.confidence - a.confidence)[0];
    return {
      confirmed: true,
      type: best?.label || "Prüfung",
      confidence: 1,
      source: "webuntis",
      evidence: best?.evidence ?? [],
    };
  }

  const best = results.sort((a, b) => b.confidence - a.confidence)[0];
  if (!best || best.confidence < config.threshold) {
    return undefined;
  }

  return {
    confirmed: false,
    type: best.label,
    confidence: best.confidence,
    source: "keyword",
    evidence: best.evidence,
  };
}

function matchTokens(value: string): string[] {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((token) => token.length >= 4);
}

function tokenMatches(messageToken: string, subjectToken: string): boolean {
  if (messageToken === subjectToken) {
    return true;
  }
  const shorter = Math.min(messageToken.length, subjectToken.length);
  const longer = Math.max(messageToken.length, subjectToken.length);
  if (shorter < 4 || shorter / longer < 0.5) {
    return false;
  }
  return messageToken.startsWith(subjectToken) || subjectToken.startsWith(messageToken);
}

/**
 * Narrows candidate lessons when a message names a subject (for example
 * "KA Mathe" -> "Mathematik"). Only used to disambiguate; a message that
 * matches more than one lesson stays unassigned.
 */
function filterBySubjectMention(candidates: Lesson[], text: string): Lesson[] {
  const messageTokens = matchTokens(text);
  if (messageTokens.length === 0) {
    return [];
  }
  return candidates.filter((lesson) => {
    const subjectTokens = [
      ...matchTokens(lesson.subject),
      ...matchTokens(lesson.subjectShort ?? ""),
    ];
    if (subjectTokens.length === 0) {
      return false;
    }
    return messageTokens.some((messageToken) =>
      subjectTokens.some((subjectToken) => tokenMatches(messageToken, subjectToken)),
    );
  });
}

export interface ExamEnrichmentResult {
  lessons: Lesson[];
  unassignedMessages: IncomingMessage[];
  messageExams: Array<{ message: IncomingMessage; exam: ExamInfo }>;
}

function mergeExamInfo(existing: ExamInfo | undefined, incoming: ExamInfo): ExamInfo {
  if (!existing) {
    return incoming;
  }
  if (existing.confirmed) {
    return {
      ...existing,
      evidence: Array.from(new Set([...existing.evidence, ...incoming.evidence])),
      confidence: Math.max(existing.confidence, incoming.confidence),
    };
  }
  if (incoming.confirmed) {
    return {
      ...incoming,
      evidence: Array.from(new Set([...existing.evidence, ...incoming.evidence])),
      confidence: Math.max(existing.confidence, incoming.confidence),
    };
  }
  return {
    ...existing,
    confidence: Math.max(existing.confidence, incoming.confidence),
    evidence: Array.from(new Set([...existing.evidence, ...incoming.evidence])),
    type: incoming.confidence > existing.confidence ? incoming.type : existing.type,
  };
}

/**
 * Applies exam detection to normalized lessons and attempts to match incoming
 * calendar messages to a concrete lesson. Ambiguous or unmatched messages are
 * returned separately instead of being assigned arbitrarily.
 */
export function applyExamEnrichment(
  lessons: Lesson[],
  messages: IncomingMessage[],
  config: ExamDetectionConfig,
  timeZone: string,
): ExamEnrichmentResult {
  // Always work on copies so callers (and the central cache) never see
  // exam data leaking from one detection run into the next.
  const enrichedLessons = lessons.map((lesson) => {
    const exam = detectLessonExam(lesson, config);
    return exam ? { ...lesson, exam } : { ...lesson };
  });

  const unassignedMessages: IncomingMessage[] = [];
  const messageExams: Array<{ message: IncomingMessage; exam: ExamInfo }> = [];

  if (!config.enabled || messages.length === 0) {
    return { lessons: enrichedLessons, unassignedMessages, messageExams };
  }

  for (const message of messages) {
    const text = [message.summary, message.description, message.location]
      .filter(Boolean)
      .join(" ");
    const detected = detectExamText(text, { keywords: config.keywords });
    if (!detected.matched || detected.confidence < config.threshold) {
      continue;
    }

    const messageDate =
      message.date ?? zonedIsoToWallClock(message.startIso, timeZone)?.date ?? undefined;
    const messageStart =
      message.startMinutes ?? zonedIsoToWallClock(message.startIso, timeZone)?.minutes;
    const messageEnd =
      message.endMinutes ?? zonedIsoToWallClock(message.endIso, timeZone)?.minutes;

    let candidates = enrichedLessons.filter((lesson) => {
      if (lesson.kind !== "lesson") {
        return false;
      }
      if (messageDate && lesson.date !== messageDate) {
        return false;
      }
      if (messageStart !== undefined && messageEnd !== undefined) {
        return lesson.startMinutes < messageEnd && lesson.endMinutes > messageStart;
      }
      return messageDate !== undefined;
    });
    if (candidates.length > 1) {
      const bySubject = filterBySubjectMention(candidates, text);
      if (bySubject.length > 0) {
        candidates = bySubject;
      }
    }

    const examInfo: ExamInfo = {
      confirmed: false,
      type: detected.label,
      confidence: detected.confidence,
      source: "calendar",
      evidence: detected.evidence,
    };
    messageExams.push({ message, exam: examInfo });

    if (candidates.length !== 1) {
      unassignedMessages.push(message);
      continue;
    }

    const target = enrichedLessons.find((lesson) => lesson.id === candidates[0].id);
    if (!target) {
      unassignedMessages.push(message);
      continue;
    }
    target.exam = mergeExamInfo(target.exam, examInfo);
  }

  return { lessons: enrichedLessons, unassignedMessages, messageExams };
}
