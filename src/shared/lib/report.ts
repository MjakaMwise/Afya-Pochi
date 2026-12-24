import type { Child, Milestone } from "@/shared/types";
import { campaigns } from "@/shared/mock/catalog";
import { addMonths, type Day } from "./dates";
import { firstName, formatDate, plural } from "./format";
import { claimName } from "./points";
import { healthScore, openMilestones } from "./schedule";

export const FEEDING_SOURCE = {
  title: "WHO fact sheet: Infant and young child feeding",
  url: "https://www.who.int/news-room/fact-sheets/detail/infant-and-young-child-feeding",
};

export interface HealthReport {
  /** Null while no visit is due yet */
  score: number | null;
  summary: string;
  /** Overdue visits, then the next one that is coming up */
  next: { milestone: Milestone; name: string; points: number }[];
  /** General advice for this age, from FEEDING_SOURCE */
  feeding: string | null;
}

/** Puts one child's own milestones into words. */
export function healthReport(
  child: Child,
  milestones: Milestone[],
  today: Day,
): HealthReport {
  const name = firstName(child.name);
  const open = openMilestones(milestones);
  const overdue = open.filter((m) => m.status === "overdue");
  const coming = open.find((m) => m.status === "upcoming");
  const waiting = milestones.filter((m) => m.status === "in_review").length;
  const score = healthScore(milestones);

  const sentences = [
    score === null
      ? `No visit is due for ${name} yet.`
      : overdue.length === 0
        ? `${name} has every visit that was due so far.`
        : `${plural(overdue.length, "visit")} of ${name} ${overdue.length === 1 ? "is" : "are"} overdue. Go to the clinic soon: most visits can still be caught up.`,
    waiting > 0 &&
      `${plural(waiting, "visit")} ${waiting === 1 ? "waits" : "wait"} for the supervisor.`,
    coming && `The next one is ${claimName(coming)} on ${formatDate(coming.dueDate)}.`,
  ];

  return {
    score,
    summary: sentences.filter(Boolean).join(" "),
    next: [...overdue, ...(coming ? [coming] : [])].map((milestone) => ({
      milestone,
      name: claimName(milestone),
      points: campaigns.find((c) => c.id === milestone.campaignId)!.points,
    })),
    feeding:
      today < addMonths(child.dob, 6)
        ? "Give only breast milk for the first 6 months, no other food or water."
        : today < addMonths(child.dob, 24)
          ? "Give safe and varied food together with breast milk, up to 2 years or longer."
          : null,
  };
}
