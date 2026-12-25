/** How numbers of a clock and a calendar are written. Dates for people go through formatDate (Calendar.tsx). */

/** At least two digits: 7 is "07". */
export const twoDigits = (n: number): string => String(n).padStart(2, "0");

/** Whole seconds as 0:07, 12:05 or 1:02:05. */
export function clock(seconds: number): string {
  const h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = seconds % 60;
  return h ? `${h}:${twoDigits(m)}:${twoDigits(s)}` : `${m}:${twoDigits(s)}`;
}
