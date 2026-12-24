/**
 * Calendar helpers. A `Day` is a calendar date in the reader's own time zone,
 * written as YYYY-MM-DD, so that days can be compared as text.
 */
export type Day = string;

const two = (n: number) => String(n).padStart(2, "0");

export const toDay = (date: Date): Day =>
  `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

export const today = (): Day => toDay(new Date());

/** The start of a `Day`, or the exact moment of a full timestamp. */
export function toDate(iso: string): Date {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return day
    ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3]))
    : new Date(iso);
}

/** The calendar day of a timestamp. */
export const dayOf = (iso: string): Day => toDay(toDate(iso));

export function addDays(day: Day, days: number): Day {
  const date = toDate(day);
  date.setDate(date.getDate() + days);
  return toDay(date);
}

/** The same day of a later month, or its last day: 31 August + 6 months = 28 February. */
export function addMonths(day: Day, months: number): Day {
  const date = toDate(day);
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return toDay(target);
}

/** Whole calendar days from one day to another; negative when `to` is earlier. */
export const daysBetween = (from: Day, to: Day): number =>
  Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000);
