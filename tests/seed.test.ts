import { describe, expect, test } from "bun:test";
import { createSampleData, sampleEvents } from "@/shared/mock/seed";
import { staff } from "@/shared/mock/catalog";
import { addDays, dayOf, toDate, toDay } from "@/shared/lib/dates";
import {
  claimName,
  heldPoints,
  oldPoints,
  wasFlagged,
  walletBalance,
  walletHistory,
} from "@/shared/lib/points";
import { healthScore, milestonesFor } from "@/shared/lib/schedule";
import type { DemoData } from "@/shared/types";

const at = (day: string, hours = 0, minutes = 5) => {
  const date = toDate(day);
  date.setHours(hours, minutes);
  return date;
};

const visitsOf = (data: DemoData, childId: string, status: string, day: string) =>
  milestonesFor(data.children.find((c) => c.id === childId)!, data.claims, day)
    .filter((m) => m.status === status)
    .map((m) => m.visitId);

/** What the README and the presentation count on, whatever day it is. */
function check(day: string) {
  const data = createSampleData(at(day));
  const story = {
    events: data.claims.length + data.redemptions.length +
      data.claims.filter((c) => c.decision).length,
    flagged: data.claims
      .filter(wasFlagged)
      .map((c) => `${c.childId ?? c.parentId} ${claimName(c)}: ${c.status}`),
    amina: walletBalance(data, "par_amina"),
    aminaOld: oldPoints(data, "par_amina", day),
    james: [walletBalance(data, "par_james"), heldPoints(data, "par_james")],
    overdue: data.children.flatMap((c) =>
      visitsOf(data, c.id, "overdue", day).map((visit) => `${c.id} ${visit}`),
    ),
    newest: data.claims.every((c) => dayOf(c.date) < day),
    zawadi: healthScore(milestonesFor(data.children[0], data.claims, day)),
  };
  expect(story).toEqual({
    events: sampleEvents.length,
    flagged: [
      "chd_zawadi 14-Week Immunization: refused",
      "chd_wambui Skilled Delivery: paid",
      "chd_neema Vitamin A, 12 months: held",
      "par_beatrice Prenatal Check-In: held",
    ],
    amina: 1690,
    aminaOld: 60,
    james: [400, 100],
    overdue: ["chd_baraka vita48", "chd_neema m18", "chd_neema vita18"],
    newest: true,
    zawadi: 100,
  });
}

describe("sample data", () => {
  // Months have different lengths: 14 months include a leap day and every kind of month end.
  test("tells the same story on every day", () => {
    for (let day = "2027-02-01"; day < "2028-04-01"; day = addDays(day, 1)) {
      try {
        check(day);
      } catch (error) {
        throw new Error(`On ${day}: ${(error as Error).message}`);
      }
    }
  }, 60_000);

  test("starts from the real date", () => {
    expect(createSampleData().startedOn).toBe(toDay(new Date()));
  });

  test("only uses phone numbers that are set aside for tests", () => {
    const phones = createSampleData().parents.map((p) => p.phone);
    expect(new Set(phones).size).toBe(phones.length);
    for (const phone of phones) expect(phone).toMatch(/^\+254199\d{6}$/);
  });

  test("the lists of the clinics do not give away who a family is", () => {
    const { parents } = createSampleData();
    expect(new Set(parents.map((p) => p.token)).size).toBe(parents.length);
    for (const { token, name } of parents)
      expect(name.toUpperCase()).not.toContain(token.slice(3));
  });

  test("the balance in the history ends at the balance of the wallet", () => {
    const data = createSampleData();
    for (const { id } of data.parents) {
      const newest = walletHistory(data, id).find((l) => l.balanceAfter !== undefined);
      expect(newest?.balanceAfter ?? 0).toBe(walletBalance(data, id));
    }
  });

  test("clinic staff only confirm visits of their own clinic", () => {
    for (const claim of createSampleData().claims)
      expect(staff.find((s) => s.id === claim.staffId)?.facilityId).toBe(claim.facilityId);
  });
});
