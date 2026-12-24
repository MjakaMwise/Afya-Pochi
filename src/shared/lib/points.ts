import {
  campaigns,
  facilities,
  INVOICE_THRESHOLD,
  MH_COOLDOWN_DAYS,
  OLD_POINTS_MONTHS,
  partners,
  PRENATAL_GAP_DAYS,
  REDEMPTION_MIN,
  REVIEW_HOURS,
  REVIEW_THRESHOLD,
  staff,
} from "@/shared/mock/catalog";
import type {
  Campaign,
  Claim,
  DemoData,
  Redemption,
  StaffUser,
  Transaction,
} from "@/shared/types";
import { voucherCode } from "./codes";
import {
  addDays,
  addMonths,
  dayOf,
  daysBetween,
  toDay,
  today as currentDay,
  type Day,
} from "./dates";
import { formatDate } from "./format";
import { milestonesFor, VISITS } from "./schedule";

/**
 * All rules about points. The functions change nothing themselves: they return
 * the next data or say what is wrong. The store, the sample data and the
 * previews on the screens share them, so what a screen announces is what happens.
 */
export type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

const refuse = (error: string) => ({ ok: false as const, error });

/** "6-Week Immunization", or "Vitamin A, 12 months" where one campaign has several doses. */
export function claimName(claim: Pick<Claim, "campaignId" | "visitId">): string {
  const name =
    campaigns.find((c) => c.id === claim.campaignId)?.name ?? "Clinic visit";
  const doses = VISITS.filter((v) => v.campaignId === claim.campaignId);
  const dose = doses.find((v) => v.id === claim.visitId);
  return dose && doses.length > 1 ? `${name}, ${dose.age}` : name;
}

// ---------------------------------------------------------------------------
// Wallet. Points belong to the parent; children never hold a wallet.
// ---------------------------------------------------------------------------

const sum = (items: { points: number }[]) =>
  items.reduce((total, item) => total + item.points, 0);

/** When the points of a claim were settled: at once, or by the supervisor. */
const settledAt = (claim: Claim) => claim.decision?.at ?? claim.date;

const claimsOf = (data: DemoData, parentId: string, status: Claim["status"]) =>
  data.claims.filter((c) => c.parentId === parentId && c.status === status);

const redemptionsOf = (data: DemoData, parentId: string) =>
  data.redemptions.filter((r) => r.parentId === parentId);

/** 1 point = KES 1. Points on hold and refused points are not in the balance. */
export const walletBalance = (data: DemoData, parentId: string): number =>
  sum(claimsOf(data, parentId, "paid")) - sum(redemptionsOf(data, parentId));

/** Points that wait for a supervisor. */
export const heldPoints = (data: DemoData, parentId: string): number =>
  sum(claimsOf(data, parentId, "held"));

/** Unspent points older than 11 months. A redemption uses the oldest points first. */
export function oldPoints(
  data: DemoData,
  parentId: string,
  today: Day = currentDay(),
): number {
  const old = claimsOf(data, parentId, "paid").filter(
    (c) => addMonths(dayOf(settledAt(c)), OLD_POINTS_MONTHS) < today,
  );
  return Math.max(0, sum(old) - sum(redemptionsOf(data, parentId)));
}

/** Every line of the wallet with the balance after it, newest first. */
export function walletHistory(data: DemoData, parentId: string): Transaction[] {
  const types = { paid: "earn", held: "pending", refused: "refused" } as const;
  const lines: Transaction[] = [
    ...data.claims
      .filter((c) => c.parentId === parentId)
      .map((c) => ({
        id: c.id,
        type: types[c.status],
        label: claimName(c),
        childName: data.children.find((child) => child.id === c.childId)?.name,
        points: c.points,
        date: settledAt(c),
        reason: c.decision?.reason,
      })),
    ...redemptionsOf(data, parentId).map((r) => ({
      id: r.id,
      type: "redeem" as const,
      label: partners.find((p) => p.id === r.partnerId)?.name ?? "Partner",
      points: -r.points,
      date: r.date,
      code: r.code,
    })),
  ].sort((a, b) => Date.parse(a.date) - Date.parse(b.date));

  let balance = 0;
  for (const line of lines) {
    if (line.type === "earn" || line.type === "redeem") {
      balance += line.points;
      line.balanceAfter = balance;
    }
  }
  return lines.reverse();
}

export function redeem(
  data: DemoData,
  input: { parentId: string; partnerId: string; points: number },
  now: Date,
): Result<{ data: DemoData; redemption: Redemption }> {
  const { parentId, points } = input;
  const partner = partners.find((p) => p.id === input.partnerId);
  if (!data.parents.some((p) => p.id === parentId))
    return refuse("This account does not exist.");
  if (!partner) return refuse("Choose a partner first.");
  if (!Number.isInteger(points))
    return refuse("Enter whole points, without decimals.");
  if (points < REDEMPTION_MIN)
    return refuse(`The smallest redemption is ${REDEMPTION_MIN} points.`);
  if (points < partner.minRedemption)
    return refuse(`${partner.name} starts at ${partner.minRedemption} points.`);
  const balance = walletBalance(data, parentId);
  if (points > balance)
    return refuse(`Not enough points. You have ${balance}.`);

  const number = data.redemptions.length + 1;
  const redemption: Redemption = {
    id: `red_${number}`,
    date: now.toISOString(),
    parentId,
    partnerId: partner.id,
    points,
    code: voucherCode(number),
  };
  return {
    ok: true,
    redemption,
    data: { ...data, redemptions: [...data.redemptions, redemption] },
  };
}

// ---------------------------------------------------------------------------
// Claims of the clinics
// ---------------------------------------------------------------------------

/** How unusual a claim looks, 0–100. A repeat is enough for a review on its own. */
export function computeAnomaly(input: {
  points: number;
  /** Claims the same person sent earlier today */
  sameStaffTodayCount: number;
  /** Where the same visit was recorded before, if it was */
  recordedBefore?: string;
}): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 8;
  if (input.points > INVOICE_THRESHOLD) {
    score += 28;
    reasons.push(`High-value event (over ${INVOICE_THRESHOLD} pts)`);
  }
  if (input.sameStaffTodayCount >= 5) {
    score += 22;
    reasons.push("Many claims by the same person that day");
  } else if (input.sameStaffTodayCount >= 3) {
    score += 12;
    reasons.push("Several claims by the same person that day");
  }
  if (input.recordedBefore) {
    score += 45;
    reasons.push(input.recordedBefore);
  }
  return { score: Math.min(score, 100), reasons };
}

/** Claims that went to the supervisor, whatever was decided. */
export const wasFlagged = (claim: Claim) =>
  claim.anomalyScore >= REVIEW_THRESHOLD;

/** Last moment for the supervisor's decision. */
export const decideBy = (claim: Claim): Date =>
  new Date(Date.parse(claim.date) + REVIEW_HOURS * 3_600_000);

/** How long the parent has to wait for the next mental-health consult; null if not at all. */
export function mentalHealthWait(
  data: DemoData,
  parentId: string,
  today: Day = currentDay(),
): { from: Day; days: number } | null {
  const consults = campaigns.filter((c) => c.category === "mental_health");
  const last = data.claims
    .filter(
      (c) =>
        c.parentId === parentId &&
        c.status !== "refused" &&
        consults.some((campaign) => campaign.id === c.campaignId),
    )
    .map((c) => dayOf(c.date))
    .sort()
    .pop();
  if (!last) return null;
  const from = addDays(last, MH_COOLDOWN_DAYS);
  const days = daysBetween(today, from);
  return days > 0 ? { from, days } : null;
}

export interface ClaimInput {
  staffId: string;
  parentId: string;
  campaignId: string;
  /** Empty for visits of the parent */
  childId?: string;
  visitId?: string;
  invoiceName?: string;
}

/** What would happen to this claim now. The clinic sees this before sending it. */
export function checkClaim(
  data: DemoData,
  input: ClaimInput,
  now: Date,
): Result<{
  campaign: Campaign;
  facilityId: string;
  score: number;
  reasons: string[];
  /** The points wait for the supervisor */
  held: boolean;
  needsInvoice: boolean;
}> {
  const today = toDay(now);
  const member = staff.find((s) => s.id === input.staffId);
  const facility = facilities.find((f) => f.id === member?.facilityId);
  const campaign = campaigns.find((c) => c.id === input.campaignId);

  if (!facility) return refuse("Only clinic staff can issue points.");
  if (!data.parents.some((p) => p.id === input.parentId))
    return refuse("Choose a parent first.");
  if (!campaign) return refuse("Choose a visit first.");
  if (!facility.categories.includes(campaign.category))
    return refuse(`${facility.name} cannot issue points for this visit.`);

  const forChild = campaign.subject === "child";
  const before = data.claims.filter(
    (c) =>
      c.parentId === input.parentId &&
      c.campaignId === campaign.id &&
      (!forChild ||
        (c.childId === input.childId && c.visitId === input.visitId)),
  );
  if (before.some((c) => c.status === "held"))
    return refuse("A claim for this visit already waits for the supervisor.");

  let recordedBefore: string | undefined;
  if (forChild) {
    const child = data.children.find(
      (c) => c.id === input.childId && c.parentId === input.parentId,
    );
    if (!child) return refuse("Choose a child of this parent.");
    const milestone = milestonesFor(child, data.claims, today).find(
      (m) => m.visitId === input.visitId && m.campaignId === campaign.id,
    );
    if (!milestone) return refuse("Choose a visit of this child.");
    if (milestone.dueDate > today)
      return refuse(`This visit is not due before ${formatDate(milestone.dueDate)}.`);
    if (milestone.status === "complete")
      recordedBefore = milestone.recordedOn
        ? `Already recorded on ${formatDate(milestone.recordedOn)}`
        : "Already in the child's booklet";
  } else if (campaign.category === "mental_health") {
    const wait = mentalHealthWait(data, input.parentId, today);
    if (wait)
      return refuse(
        `The next consult counts from ${formatDate(wait.from)}: there must be ${MH_COOLDOWN_DAYS} days between two consults.`,
      );
  } else {
    const recent = before.find(
      (c) =>
        c.status === "paid" &&
        daysBetween(dayOf(c.date), today) < PRENATAL_GAP_DAYS,
    );
    if (recent) recordedBefore = `Already recorded on ${formatDate(recent.date)}`;
  }

  const { score, reasons } = computeAnomaly({
    points: campaign.points,
    sameStaffTodayCount: data.claims.filter(
      (c) => c.staffId === input.staffId && dayOf(c.date) === today,
    ).length,
    recordedBefore,
  });
  return {
    ok: true,
    campaign,
    facilityId: facility.id,
    score,
    reasons,
    held: score >= REVIEW_THRESHOLD,
    needsInvoice: campaign.points > INVOICE_THRESHOLD,
  };
}

/** The clinic confirms a visit: the points are paid at once, or held for the supervisor. */
export function recordClaim(
  data: DemoData,
  input: ClaimInput,
  now: Date,
): Result<{ data: DemoData; claim: Claim }> {
  const check = checkClaim(data, input, now);
  if (!check.ok) return check;
  if (check.needsInvoice && !input.invoiceName)
    return refuse(`Events above ${INVOICE_THRESHOLD} points need an invoice.`);

  const forChild = check.campaign.subject === "child";
  const claim: Claim = {
    id: `clm_${data.claims.length + 1}`,
    date: now.toISOString(),
    facilityId: check.facilityId,
    staffId: input.staffId,
    parentId: input.parentId,
    childId: forChild ? input.childId : undefined,
    campaignId: check.campaign.id,
    visitId: forChild ? input.visitId : undefined,
    points: check.campaign.points,
    anomalyScore: check.score,
    reasons: check.reasons,
    invoiceName: check.needsInvoice ? input.invoiceName : undefined,
    status: check.held ? "held" : "paid",
  };
  return { ok: true, claim, data: { ...data, claims: [...data.claims, claim] } };
}

/** A supervisor releases or refuses held points. Clinic and parent both see the reason. */
export function decideClaim(
  data: DemoData,
  input: {
    staffId: string;
    claimId: string;
    outcome: "released" | "refused";
    reason: string;
  },
  now: Date,
): Result<{ data: DemoData; claim: Claim }> {
  const held = data.claims.find((c) => c.id === input.claimId);
  const reason = input.reason.trim();
  if (staff.find((s) => s.id === input.staffId)?.role !== "supervisor")
    return refuse("Only a supervisor can decide this.");
  if (held?.status !== "held")
    return refuse("This claim was already decided.");
  if (!reason)
    return refuse("Write a reason first. The clinic and the parent will see it.");

  const claim: Claim = {
    ...held,
    status: input.outcome === "released" ? "paid" : "refused",
    decision: {
      outcome: input.outcome,
      reason,
      staffId: input.staffId,
      at: now.toISOString(),
    },
  };
  return {
    ok: true,
    claim,
    data: {
      ...data,
      claims: data.claims.map((c) => (c.id === claim.id ? claim : c)),
    },
  };
}

/** Clinic staff see the claims of their own clinic, a supervisor sees all. Newest first. */
export const visibleClaims = (claims: Claim[], user: StaffUser): Claim[] =>
  claims
    .filter(
      (c) => user.role === "supervisor" || c.facilityId === user.facilityId,
    )
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
