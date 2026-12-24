import type { Child, Claim, Milestone, MilestoneStatus } from "@/shared/types";
import { addDays, addMonths, dayOf, today as currentDay, type Day } from "./dates";

/**
 * Where the ages below come from. When the ministry publishes a new schedule,
 * change VISITS, these lines and tests/schedule.test.ts together.
 *
 * Left out: yellow fever and malaria vaccines (only in some counties), Td for
 * pregnant women, and COVID-19 from 12 years.
 */
export const SCHEDULE_SOURCE = {
  title: "Kenya National Immunization Schedule 2025",
  publisher: "Ministry of Health, Republic of Kenya",
  revisedOn: "2025-10-22",
  checkedOn: "2026-12-24",
  url: "https://osp.nckenya.go.ke/media/uploads/1776707523ATION_SCHEDULE_2025_-_Revision_(1).pdf",
};

export interface Visit {
  id: string;
  campaignId: string;
  /** Age of the child, in words */
  age: string;
  weeks?: number;
  months?: number;
  girlsOnly?: boolean;
  /** Age in months from which the visit no longer takes place */
  untilMonths?: number;
  /** Not on the schedule: confirmed once at most, but never due or overdue */
  unscheduled?: boolean;
}

/**
 * Vitamin A starts at 6 months and is "given after every 6 months until 5 years".
 * A missed dose is not made up for: the next one takes its place.
 */
const VITAMIN_A_MONTHS = [6, 12, 18, 24, 30, 36, 42, 48, 54];

export const VISITS: Visit[] = [
  { id: "delivery", campaignId: "cmp_delivery", age: "At birth", weeks: 0, unscheduled: true },
  { id: "birth", campaignId: "cmp_birth", age: "At birth", weeks: 0 },
  { id: "w6", campaignId: "cmp_6wk", age: "6 weeks", weeks: 6 },
  { id: "w10", campaignId: "cmp_10wk", age: "10 weeks", weeks: 10 },
  { id: "w14", campaignId: "cmp_14wk", age: "14 weeks", weeks: 14 },
  { id: "m9", campaignId: "cmp_9mo", age: "9 months", months: 9 },
  { id: "m18", campaignId: "cmp_18mo", age: "18 months", months: 18 },
  ...VITAMIN_A_MONTHS.map((months) => ({
    id: `vita${months}`,
    campaignId: "cmp_vita",
    age: `${months} months`,
    months,
    untilMonths: months + 6,
  })),
  { id: "hpv", campaignId: "cmp_hpv", age: "10 years", months: 120, girlsOnly: true },
];

export const dueDate = (dob: Day, visit: Visit): Day =>
  visit.months === undefined
    ? addDays(dob, (visit.weeks ?? 0) * 7)
    : addMonths(dob, visit.months);

/**
 * Every visit of a child with its date and status, in the order of the dates.
 * Visits that were missed and can no longer take place are left out.
 */
export function milestonesFor(
  child: Child,
  claims: Claim[],
  today: Day = currentDay(),
): Milestone[] {
  return VISITS.filter((v) => !v.girlsOnly || child.gender === "female")
    .flatMap((visit) => {
      const due = dueDate(child.dob, visit);
      const mine = claims.filter(
        (c) => c.childId === child.id && c.visitId === visit.id,
      );
      const paid = mine.find((c) => c.status === "paid");

      let status: MilestoneStatus;
      if (paid || child.booklet.includes(visit.id)) status = "complete";
      else if (mine.some((c) => c.status === "held")) status = "in_review";
      else if (visit.unscheduled) status = "open";
      else if (
        visit.untilMonths !== undefined &&
        addMonths(child.dob, visit.untilMonths) <= today
      )
        return [];
      else status = due < today ? "overdue" : "upcoming";

      return {
        id: `${child.id}:${visit.id}`,
        visitId: visit.id,
        campaignId: visit.campaignId,
        childId: child.id,
        age: visit.age,
        status,
        dueDate: due,
        recordedOn: paid && dayOf(paid.date),
      };
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

/** Visits that are still to come, the most urgent first. */
export const openMilestones = (milestones: Milestone[]) =>
  milestones.filter((m) => m.status === "overdue" || m.status === "upcoming");

/** How many visits were due so far, and how many of them are done. The delivery does not count. */
export function dueVisits(milestones: Milestone[]) {
  const scheduled = milestones.filter(
    (m) => !VISITS.find((v) => v.id === m.visitId)?.unscheduled,
  );
  const done = scheduled.filter((m) => m.status === "complete").length;
  const overdue = scheduled.filter((m) => m.status === "overdue").length;
  return { done, due: done + overdue };
}

/**
 * Share of the visits due so far that are done, 0–100. Null while nothing is
 * due yet. It says nothing about illness.
 */
export function healthScore(milestones: Milestone[]): number | null {
  const { done, due } = dueVisits(milestones);
  return due === 0 ? null : Math.round((done / due) * 100);
}
