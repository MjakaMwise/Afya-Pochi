import type { DemoData } from "@/shared/types";
import { campaigns } from "@/shared/mock/catalog";
import { addDays, toDate, toDay } from "./dates";
import { firstName, formatDate, formatPoints } from "./format";
import { claimName } from "./points";
import { milestonesFor } from "./schedule";

export interface Notice {
  id: string;
  /** ISO datetime */
  date: string;
  kind: "added" | "held" | "refused" | "due" | "overdue";
  title: string;
  text: string;
}

const NOTICE_DAYS = 30;
/** A visit is announced this many days before its date. */
const REMIND_DAYS = 14;

/** What the bell shows: everything that happened to this family in the last 30 days, newest first. */
export function noticesFor(data: DemoData, parentId: string, now: Date): Notice[] {
  const today = toDay(now);
  const children = data.children.filter((c) => c.parentId === parentId);
  const list: Notice[] = [];

  for (const claim of data.claims.filter((c) => c.parentId === parentId)) {
    const child = children.find((c) => c.id === claim.childId);
    const what = claimName(claim) + (child ? ` for ${firstName(child.name)}` : "");
    const points = formatPoints(claim.points);
    if (claim.status === "held" || claim.decision)
      list.push({
        id: `${claim.id}:held`,
        date: claim.date,
        kind: "held",
        title: `${points} on hold`,
        text: `${what}. A supervisor checks this claim first.`,
      });
    if (claim.status !== "held")
      list.push({
        id: claim.id,
        date: claim.decision?.at ?? claim.date,
        kind: claim.status === "paid" ? "added" : "refused",
        title: claim.status === "paid" ? `${points} added` : `${points} refused`,
        text: claim.decision ? `${what}. ${claim.decision.reason}` : `${what}.`,
      });
  }

  for (const child of children)
    for (const m of milestonesFor(child, data.claims, today)) {
      if (m.status !== "overdue" && m.status !== "upcoming") continue;
      const campaign = campaigns.find((c) => c.id === m.campaignId)!;
      const overdue = m.status === "overdue";
      list.push({
        id: `${m.id}:${m.status}`,
        date: toDate(addDays(m.dueDate, overdue ? 1 : -REMIND_DAYS)).toISOString(),
        kind: overdue ? "overdue" : "due",
        title: `${campaign.name} for ${firstName(child.name)}`,
        text: overdue
          ? `Was due on ${formatDate(m.dueDate)}. Visit your clinic soon.`
          : `Due on ${formatDate(m.dueDate)}.`,
      });
    }

  const oldest = toDate(addDays(today, -NOTICE_DAYS)).getTime();
  return list
    .filter((n) => Date.parse(n.date) >= oldest && Date.parse(n.date) <= now.getTime())
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

export const isNew = (notice: Notice, seenAt?: string) =>
  !seenAt || Date.parse(notice.date) > Date.parse(seenAt);
