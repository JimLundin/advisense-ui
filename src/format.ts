/** How numbers, times and dates are written for people, one way in every app. */
import type { Strings } from "./provider";

/** At least two digits: 7 is "07". */
export const twoDigits = (n: number): string => String(n).padStart(2, "0");

/** Whole seconds as 0:07, 12:05 or 1:02:05. */
export function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = seconds % 60;
  return h ? `${h}:${twoDigits(m)}:${twoDigits(s)}` : `${m}:${twoDigits(s)}`;
}

/** Brand date format: "2026 / 12 / 21". Use it wherever a date is printed. */
export function formatDate(d: Date): string {
  return `${d.getFullYear()} / ${twoDigits(d.getMonth() + 1)} / ${twoDigits(d.getDate())}`;
}

export interface FormatDateTimeOptions {
  /** IANA name of a time zone ("UTC", "Europe/Stockholm"), which is then written after the time. Default: that of the reader. */
  timeZone?: string;
}
/** The brand date with the time: "2026 / 12 / 21, 14:05", or "2026 / 12 / 21, 14:05 UTC" with a `timeZone`. For when the moment itself matters: a log, evidence. */
export function formatDateTime(d: Date, { timeZone }: FormatDateTimeOptions = {}): string {
  /* Intl throws on a moment that isn't one, which would take the whole screen with it. */
  if (Number.isNaN(d.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).formatToParts(d);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")} / ${part("month")} / ${part("day")}, ${part("hour")}:${part("minute")}${timeZone ? ` ${part("timeZoneName")}` : ""}`;
}

const MINUTE = 60_000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
/** How long ago something was: "now", "5 min", "5 h", "3 d", and its date after a week. What is still to come is its date too. */
export function agoIn(words: Strings["age"], date: Date, now: number): string {
  const passed = now - date.getTime();
  /* The clocks of two machines differ a little. */
  if (passed < -MINUTE || passed >= 7 * DAY) return formatDate(date);
  if (passed < MINUTE) return words.now;
  if (passed < HOUR) return words.minutes(Math.floor(passed / MINUTE));
  return passed < DAY ? words.hours(Math.floor(passed / HOUR)) : words.days(Math.floor(passed / DAY));
}

export interface FormatAmountOptions {
  /** All values it stands beside: a column, a row of key figures. They then share one unit, so that their sizes can be compared at a glance. */
  among?: readonly number[];
  /** A difference: what is more has a plus. */
  signed?: boolean;
  /** Digits after the point of a shortened amount. Default 1, or 2 for all of `among` when one of them would otherwise be written as 0.0. */
  digits?: number;
  /** BCP 47 locale for the marks in the number. Default "en-GB". */
  locale?: string;
}
const units = [[1e9, "B"], [1e6, "M"], [1e3, "k"]] as const;
/** A large amount, short: "140.2M", "−2.0M", "+0.3M". Under a thousand it is written out. The currency belongs in the heading. */
export function formatAmount(value: number, { among, signed, digits: asked, locale = "en-GB" }: FormatAmountOptions = {}): string {
  const largest = Math.max(...(among ?? [value]).map(Math.abs), Math.abs(value));
  const [size, unit] = units.find(([from]) => largest >= from) ?? [1, ""];
  /* A small one beside large ones gets a second digit, and all the others with it, so that the points still stand under each other. */
  const vanishes = [...(among ?? []), value].some((v) => v !== 0 && Math.abs(v / size) < 0.05);
  const digits = asked ?? (vanishes ? 2 : 1);
  const text = Math.abs(value / size).toLocaleString(locale, unit ? { minimumFractionDigits: digits, maximumFractionDigits: digits } : { maximumFractionDigits: digits });
  /* What rounds to nothing has no sign. */
  const sign = !/[1-9]/.test(text) ? "" : value < 0 ? "\u2212" : signed ? "+" : "";
  return value === 0 ? "0" : `${sign}${text}${unit}`;
}
