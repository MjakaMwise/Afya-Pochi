import type { Claim } from "@/shared/types";
import { CONCENTRATION_LIMIT, staff } from "@/shared/mock/catalog";
import { addDays, addMonths, dayOf, toDate, type Day } from "./dates";
import { claimName, wasFlagged } from "./points";

/** Figures for the facility dashboard, all worked out from the clinic's claims. */
export type Period = "daily" | "weekly" | "monthly";

export const STATS_DAYS = 30;
/** With fewer claims a large share says nothing. */
const ENOUGH_CLAIMS = 10;

const between = (claims: Claim[], from: Day, to: Day) =>
  claims.filter((c) => {
    const day = dayOf(c.date);
    return c.status === "paid" && day >= from && day <= to;
  });

const total = (claims: Claim[]) => claims.reduce((sum, c) => sum + c.points, 0);

const label = (day: Day, options: Intl.DateTimeFormatOptions) =>
  toDate(day).toLocaleDateString("en-KE", options);

/** Points issued in the last 7 days, 6 weeks or 6 months, today included. */
export function pointsOverTime(claims: Claim[], period: Period, today: Day) {
  const back = (n: number) => Array.from({ length: n }, (_, i) => n - 1 - i);
  const spans = {
    daily: () =>
      back(7).map((i) => {
        const day = addDays(today, -i);
        return { from: day, to: day, label: label(day, { weekday: "short" }) };
      }),
    weekly: () =>
      back(6).map((i) => {
        const to = addDays(today, -7 * i);
        const from = addDays(to, -6);
        return { from, to, label: label(from, { day: "numeric", month: "short" }) };
      }),
    monthly: () =>
      back(6).map((i) => {
        const from = addMonths(`${today.slice(0, 7)}-01`, -i);
        const to = addDays(addMonths(from, 1), -1);
        return { from, to, label: label(from, { month: "short" }) };
      }),
  };
  return spans[period]().map((s) => ({
    label: s.label,
    points: total(between(claims, s.from, s.to)),
  }));
}

/** Who issued what in the last 30 days. */
export function lastDays(claims: Claim[], today: Day) {
  const from = addDays(today, 1 - STATS_DAYS);
  const paid = between(claims, from, today);
  const issued = total(paid);
  const group = <K>(key: (c: Claim) => K) => [
    ...paid.reduce(
      (map, c) => map.set(key(c), (map.get(key(c)) ?? 0) + c.points),
      new Map<K, number>(),
    ),
  ];

  const topVisits = group((c) => claimName({ campaignId: c.campaignId }))
    .map(([name, points]) => ({ name, points }))
    .sort((a, b) => b.points - a.points);

  const leaderboard = group((c) => c.staffId)
    .map(([id, points]) => ({
      id,
      name: staff.find((s) => s.id === id)?.name ?? "Staff",
      points,
      share: points / issued,
      flags: claims.filter(
        (c) => c.staffId === id && wasFlagged(c) && dayOf(c.date) >= from,
      ).length,
    }))
    .sort((a, b) => b.points - a.points);

  // Among three people one always has more than 30%, so the limit needs a larger team.
  const team = staff.filter((s) => s.facilityId === paid[0]?.facilityId);
  const alert =
    team.length * CONCENTRATION_LIMIT > 1 && paid.length >= ENOUGH_CLAIMS
      ? leaderboard.find((l) => l.share > CONCENTRATION_LIMIT)
      : undefined;

  return { topVisits, leaderboard, alert };
}
