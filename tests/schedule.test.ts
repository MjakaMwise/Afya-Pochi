import { describe, expect, test } from "bun:test";
import { campaigns } from "@/shared/mock/catalog";
import { healthScore, milestonesFor, VISITS } from "@/shared/lib/schedule";
import type { Child, Claim } from "@/shared/types";

const child = (over: Partial<Child> = {}): Child => ({
  id: "chd_1",
  parentId: "par_1",
  name: "Test Mfano",
  dob: "2026-01-31",
  gender: "female",
  booklet: [],
  ...over,
});

const claim = (visitId: string, over: Partial<Claim> = {}): Claim => ({
  id: `clm_${visitId}`,
  date: "2026-02-02T09:00:00+03:00",
  facilityId: "fac_clinic",
  staffId: "stf_grace",
  parentId: "par_1",
  childId: "chd_1",
  campaignId: "cmp_birth",
  visitId,
  points: 150,
  anomalyScore: 8,
  reasons: [],
  status: "paid",
  ...over,
});

const names = (visitId: string) => {
  const visit = VISITS.find((v) => v.id === visitId)!;
  return campaigns.find((c) => c.id === visit.campaignId)!.name;
};

describe("milestones follow Kenya's published schedule", () => {
  // Kenya National Immunization Schedule 2025, Ministry of Health.
  const expected: [string, string, string][] = [
    ["birth", "Birth Vaccines", "2026-01-31"],
    ["w6", "6-Week Immunization", "2026-03-14"],
    ["w10", "10-Week Immunization", "2026-04-11"],
    ["w14", "14-Week Immunization", "2026-05-09"],
    ["vita6", "Vitamin A", "2026-07-31"],
    ["m9", "9-Month Immunization", "2026-10-31"],
    ["vita12", "Vitamin A", "2027-01-31"],
    ["m18", "18-Month Immunization", "2027-07-31"],
    ["vita18", "Vitamin A", "2027-07-31"],
    ["vita24", "Vitamin A", "2028-01-31"],
    ["vita30", "Vitamin A", "2028-07-31"],
    ["vita36", "Vitamin A", "2029-01-31"],
    ["vita42", "Vitamin A", "2029-07-31"],
    ["vita48", "Vitamin A", "2030-01-31"],
    ["vita54", "Vitamin A", "2030-07-31"],
    ["hpv", "HPV Vaccine", "2036-01-31"],
  ];

  test("every visit has the right name and date", () => {
    const rows = milestonesFor(child(), [], "2026-02-01")
      .filter((m) => m.visitId !== "delivery")
      .map((m) => [m.visitId, names(m.visitId), m.dueDate]);
    expect(rows).toEqual(expected);
  });

  test("the HPV vaccine is for girls", () => {
    const visits = milestonesFor(child({ gender: "male" }), [], "2026-02-01").map((m) => m.visitId);
    expect(visits).not.toContain("hpv");
    expect(visits).toHaveLength(expected.length);
  });

  test("a child born on the last day of a month keeps valid dates", () => {
    const due = milestonesFor(child({ dob: "2025-08-31" }), [], "2026-02-01").find(
      (m) => m.visitId === "vita6",
    );
    expect(due?.dueDate).toBe("2026-02-28");
  });

  test("every visit belongs to a campaign for children", () => {
    for (const visit of VISITS) {
      expect(campaigns.find((c) => c.id === visit.campaignId)?.subject).toBe("child");
    }
  });
});

describe("status of a milestone", () => {
  const status = (visitId: string, claims: Claim[], today: string, c = child()) =>
    milestonesFor(c, claims, today).find((m) => m.visitId === visitId)?.status;

  test("moves from upcoming to overdue on the day after its date", () => {
    expect(status("w6", [], "2026-03-13")).toBe("upcoming");
    expect(status("w6", [], "2026-03-14")).toBe("upcoming");
    expect(status("w6", [], "2026-03-15")).toBe("overdue");
  });

  test("a paid claim completes it, a held one waits, a refused one changes nothing", () => {
    expect(status("w6", [claim("w6")], "2026-06-01")).toBe("complete");
    expect(status("w6", [claim("w6", { status: "held" })], "2026-06-01")).toBe("in_review");
    expect(status("w6", [claim("w6", { status: "refused" })], "2026-06-01")).toBe("overdue");
    // A second claim for a visit that was already confirmed does not reopen it.
    expect(status("w6", [claim("w6"), claim("w6", { status: "held" })], "2026-06-01")).toBe("complete");
  });

  test("claims of another child do not count", () => {
    expect(status("w6", [claim("w6", { childId: "chd_2" })], "2026-06-01")).toBe("overdue");
  });

  test("an entry from the booklet counts as complete", () => {
    expect(status("w6", [], "2026-06-01", child({ booklet: ["w6"] }))).toBe("complete");
  });

  test("a missed Vitamin A dose gives way to the next one, and all end at 5 years", () => {
    const doses = (today: string, claims: Claim[] = []) =>
      milestonesFor(child(), claims, today)
        .filter((m) => m.campaignId === "cmp_vita" && m.status !== "upcoming")
        .map((m) => `${m.visitId} ${m.status}`);
    expect(doses("2027-01-30")).toEqual(["vita6 overdue"]);
    expect(doses("2027-02-01")).toEqual(["vita12 overdue"]);
    expect(doses("2031-01-30")).toEqual(["vita54 overdue"]);
    expect(doses("2031-01-31")).toEqual([]);
    // What a clinic recorded in time stays on the list.
    expect(doses("2031-01-31", [claim("vita6")])).toEqual(["vita6 complete"]);
    expect(status("m9", [], "2031-01-31")).toBe("overdue");
  });

  test("the delivery is never overdue", () => {
    expect(status("delivery", [], "2030-01-01")).toBe("open");
    expect(status("delivery", [claim("delivery")], "2030-01-01")).toBe("complete");
  });
});

describe("health score", () => {
  const score = (claims: Claim[], today: string, c = child()) =>
    healthScore(milestonesFor(c, claims, today));

  test("is the share of due visits that a clinic confirmed", () => {
    expect(score([], "2026-04-01")).toBe(0); // birth and 6 weeks are overdue
    expect(score([claim("birth")], "2026-04-01")).toBe(50);
    expect(score([claim("birth"), claim("w6")], "2026-04-01")).toBe(100);
  });

  test("does not exist before the first visit is due", () => {
    expect(score([], "2026-01-31")).toBeNull();
  });

  test("ignores the delivery", () => {
    expect(score([claim("delivery")], "2026-04-01")).toBe(0);
  });
});
