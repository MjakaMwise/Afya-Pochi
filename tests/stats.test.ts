import { describe, expect, test } from "bun:test";
import { lastDays, pointsOverTime } from "@/shared/lib/stats";
import type { Claim } from "@/shared/types";

const claim = (day: string, points: number, over: Partial<Claim> = {}): Claim => ({
  id: `clm_${day}_${points}`,
  date: `${day}T09:00:00`,
  facilityId: "fac_clinic",
  staffId: "stf_grace",
  parentId: "par_1",
  campaignId: "cmp_birth",
  points,
  anomalyScore: 8,
  reasons: [],
  status: "paid",
  ...over,
});
const today = "2026-12-24";
const points = (rows: { points: number }[]) => rows.map((r) => r.points);

describe("points issued over time", () => {
  const claims = [
    claim("2026-12-24", 1),
    claim("2026-12-18", 10),
    claim("2026-12-17", 100),
    claim("2026-11-30", 1000),
    claim("2026-07-01", 10000),
    claim("2026-06-30", 100000),
    claim("2026-12-24", 7, { status: "held" }),
    claim("2026-12-24", 7, { status: "refused" }),
  ];

  test("adds up days, weeks and months, and leaves out what was not paid", () => {
    expect(points(pointsOverTime(claims, "daily", today))).toEqual([10, 0, 0, 0, 0, 0, 1]);
    expect(points(pointsOverTime(claims, "weekly", today))).toEqual([0, 0, 1000, 0, 100, 11]);
    expect(points(pointsOverTime(claims, "monthly", today))).toEqual([10000, 0, 0, 0, 1000, 111]);
  });

  test("ends with today", () => {
    expect(pointsOverTime(claims, "daily", today)[6].label).toBe("Thu");
    expect(pointsOverTime(claims, "monthly", today).map((m) => m.label.slice(0, 3))).toEqual([
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ]);
  });
});

describe("the last 30 days", () => {
  test("rank staff and visits by points", () => {
    const { leaderboard, topVisits } = lastDays(
      [
        claim("2026-12-24", 100),
        claim("2026-11-25", 200, { staffId: "stf_faith", campaignId: "cmp_6wk" }),
        claim("2026-11-24", 999),
        claim("2026-12-01", 100, { status: "held", anomalyScore: 53 }),
      ],
      today,
    );
    expect(leaderboard.map((l) => [l.name, l.points, l.flags])).toEqual([
      ["Faith Kamau", 200, 0],
      ["Grace Achieng", 100, 1],
    ]);
    expect(topVisits).toEqual([
      { name: "6-Week Immunization", points: 200 },
      { name: "Birth Vaccines", points: 100 },
    ]);
  });

  const team = ["stf_grace", "stf_faith", "stf_peter", "stf_lucy"];
  const spread = (shares: number[]) =>
    team.flatMap((staffId, i) =>
      Array.from({ length: shares[i] }, () => claim(today, 100, { staffId })),
    );

  test("warn when one person issued more than 30% of the points", () => {
    expect(lastDays(spread([4, 2, 2, 2]), today).alert?.name).toBe("Grace Achieng");
    expect(lastDays(spread([3, 3, 2, 2]), today).alert).toBeUndefined();
  });

  test("do not warn on a handful of claims or in a small team", () => {
    expect(lastDays(spread([1, 1, 0, 0]), today).alert).toBeUndefined();
    const centre = Array.from({ length: 12 }, (_, i) =>
      claim(today, 200, { facilityId: "fac_counselling", staffId: i ? "stf_daniel" : "stf_esther" }),
    );
    expect(lastDays(centre, today).alert).toBeUndefined();
  });

  test("are empty for a clinic without claims", () => {
    expect(lastDays([], today)).toEqual({ topVisits: [], leaderboard: [], alert: undefined });
  });
});
