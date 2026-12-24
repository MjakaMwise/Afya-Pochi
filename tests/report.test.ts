import { describe, expect, test } from "bun:test";
import { healthReport } from "@/shared/lib/report";
import { milestonesFor } from "@/shared/lib/schedule";
import type { Child } from "@/shared/types";

const child = (over: Partial<Child>): Child => ({
  id: "chd_1",
  parentId: "par_1",
  name: "Tumaini Mfano",
  dob: "2026-06-01",
  gender: "male",
  booklet: [],
  ...over,
});

const report = (c: Child, today: string) => healthReport(c, milestonesFor(c, [], today), today);

describe("the report of a child", () => {
  test("is about that child", () => {
    const text = JSON.stringify([
      report(child({ booklet: ["birth", "w6"] }), "2026-07-20"),
      report(child({}), "2026-12-24"),
    ]);
    expect(text).toContain("Tumaini");
    expect(text).not.toMatch(/Zawadi|Baraka|Neema/);
  });

  test("lists what is overdue, then the next visit", () => {
    const { score, next } = report(child({ booklet: ["birth"] }), "2026-08-15");
    expect(score).toBe(33); // 1 of 3: birth, 6 weeks, 10 weeks
    expect(next.map((n) => [n.name, n.milestone.status, n.points])).toEqual([
      ["6-Week Immunization", "overdue", 200],
      ["10-Week Immunization", "overdue", 200],
      ["14-Week Immunization", "upcoming", 200],
    ]);
  });

  test("has no score on the first day of life", () => {
    const { score, summary, next } = report(child({}), "2026-06-01");
    expect(score).toBeNull();
    expect(next).toHaveLength(1);
    expect(summary).toContain("Birth Vaccines");
  });

  test("gives feeding advice that fits the age", () => {
    const advice = (today: string) => report(child({}), today).feeding;
    expect(advice("2026-11-30")).toContain("only breast milk");
    expect(advice("2026-12-01")).toContain("varied food");
    expect(advice("2028-05-31")).toContain("varied food");
    expect(advice("2028-06-01")).toBeNull();
  });

  test("works for a child whose schedule is finished", () => {
    const { next, summary } = report(
      child({ dob: "2014-01-01", booklet: milestonesFor(child({ dob: "2014-01-01" }), [], "2026-01-01").map((m) => m.visitId) }),
      "2026-12-24",
    );
    expect(next).toEqual([]);
    expect(summary).toBe("Tumaini has every visit that was due so far.");
  });
});
