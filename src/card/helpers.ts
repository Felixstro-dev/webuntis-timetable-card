import { dateTimePartsInZone } from "../data/time";

/** Minimal color helpers used for accessible accents and button labels. */

function parseHexColor(color: string): { r: number; g: number; b: number } | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!match) {
    return undefined;
  }
  let hex = match[1];
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

function channelLuminance(channel: number): number {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(color: string): number {
  const rgb = parseHexColor(color);
  if (!rgb) {
    return 0;
  }
  return (
    0.2126 * channelLuminance(rgb.r) +
    0.7152 * channelLuminance(rgb.g) +
    0.0722 * channelLuminance(rgb.b)
  );
}

/**
 * Returns a readable text color for text on top of the given accent color.
 * 0.179 is the luminance at which black and white text have the same WCAG
 * contrast ratio, so the returned color is always the higher-contrast one.
 */
export function accentContrastColor(color: string): string {
  return relativeLuminance(color) > 0.179 ? "#071018" : "#ffffff";
}

export interface AvatarInfo {
  image?: string;
  text: string;
}

export function resolveAvatar(avatar: string | undefined, name: string): AvatarInfo {
  const value = (avatar ?? "").trim();
  if (
    value &&
    (/^(https?:)?\/\//i.test(value) ||
      /^data:image\//i.test(value) ||
      /^\/local\//i.test(value) ||
      /^\/api\//i.test(value))
  ) {
    return { image: value, text: name.slice(0, 1).toUpperCase() };
  }
  if (value) {
    return { text: value };
  }
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toUpperCase())
    .join("");
  return { text: initials || "?" };
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatClockTime(timestamp: number, timeZone: string): string {
  const parts = dateTimePartsInZone(new Date(timestamp), timeZone);
  return `${pad2(parts.hour)}:${pad2(parts.minute)}`;
}

/** "14:02" for today, "21.12. 14:02" for older cache entries. */
export function formatLastUpdate(timestamp: number, today: string, timeZone: string): string {
  const parts = dateTimePartsInZone(new Date(timestamp), timeZone);
  const time = `${pad2(parts.hour)}:${pad2(parts.minute)}`;
  if (parts.date === today) {
    return time;
  }
  const [, month, day] = parts.date.split("-");
  return `${day}.${month}. ${time}`;
}

export function formatDateTimeTitle(timestamp: number, timeZone: string): string {
  const parts = dateTimePartsInZone(new Date(timestamp), timeZone);
  const [year, month, day] = parts.date.split("-");
  return `${day}.${month}.${year} ${pad2(parts.hour)}:${pad2(parts.minute)}`;
}
