import { addMonths, daysBetween, toDate, today as currentDay, type Day } from "./dates";

/** Points are pegged 1:1 to KES. */
export const formatKES = (points: number) =>
  `KES ${Math.abs(points).toLocaleString("en-KE")}`;

export const formatPoints = (points: number) =>
  `${points.toLocaleString("en-KE")} pts`;

export const plural = (n: number, one: string, many = `${one}s`) =>
  `${n} ${n === 1 ? one : many}`;

export const firstName = (name: string) => name.trim().split(/\s+/)[0];

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/** "6 weeks" while the schedule counts in weeks, then "7 months", then "4 years". */
export function ageFromDob(dob: Day, today: Day = currentDay()): string {
  const weeks = Math.floor(daysBetween(dob, today) / 7);
  if (weeks < 1) return "Newborn";
  if (weeks <= 14) return plural(weeks, "week");
  const birth = toDate(dob);
  const now = toDate(today);
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (addMonths(dob, months) > today) months -= 1;
  return months < 24
    ? plural(months, "month")
    : plural(Math.floor(months / 12), "year");
}

export const formatDate = (iso: string): string =>
  toDate(iso).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatDateTime = (iso: string): string =>
  toDate(iso).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

/** "Due in 11 days", "Due today", "12 days overdue" */
export function dueText(dueDate: Day, today: Day = currentDay()): string {
  const days = daysBetween(today, dueDate);
  if (days < 0) return `${plural(-days, "day")} overdue`;
  return days === 0 ? "Due today" : `Due in ${plural(days, "day")}`;
}

export const healthScoreColor = (score: number) =>
  score > 70 ? "#1D9E75" : score >= 40 ? "#E0A100" : "#E0533D";

export const healthScoreLabel = (score: number) =>
  score > 70 ? "Good" : score >= 40 ? "Fair" : "Needs attention";

/** Anomaly chip color band for the staff audit trail. */
export function anomalyBand(score: number): {
  label: string;
  className: string;
} {
  if (score >= 70)
    return { label: "Critical", className: "bg-red-100 text-red-700" };
  if (score >= 50)
    return { label: "High", className: "bg-orange-100 text-orange-700" };
  if (score >= 30)
    return { label: "Elevated", className: "bg-amber-100 text-amber-700" };
  return { label: "Normal", className: "bg-brand-100 text-brand-700" };
}
