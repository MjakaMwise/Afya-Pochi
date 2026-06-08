import { NOW } from "@/shared/mock/seed";

/** Points are pegged 1:1 to KES. */
export const formatKES = (points: number) =>
  `KES ${Math.abs(points).toLocaleString("en-KE")}`;

export const formatPoints = (points: number) =>
  `${points.toLocaleString("en-KE")} pts`;

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

export const avatarUrl = (name: string, color = "1D9E75") =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(
    name,
  )}&background=${color}&color=fff&bold=true&format=svg`;

export function ageFromDob(dob: string): string {
  const birth = new Date(dob);
  const months =
    (NOW.getFullYear() - birth.getFullYear()) * 12 +
    (NOW.getMonth() - birth.getMonth());
  if (months < 24) return `${Math.max(months, 0)} months`;
  return `${Math.floor(months / 12)} years`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-KE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Whole days from `iso` to NOW (positive = in the past). */
export function daysSince(iso: string): number {
  return Math.floor((NOW.getTime() - new Date(iso).getTime()) / 86_400_000);
}

/** Whole days from NOW to `iso` (positive = in the future). */
export function daysUntil(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - NOW.getTime()) / 86_400_000);
}

export function monthsSince(iso: string): number {
  const d = new Date(iso);
  return (
    (NOW.getFullYear() - d.getFullYear()) * 12 + (NOW.getMonth() - d.getMonth())
  );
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
