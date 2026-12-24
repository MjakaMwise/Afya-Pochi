// ---------------------------------------------------------------------------
// Core domain types for Afya Pochi
// ---------------------------------------------------------------------------

export type Gender = "male" | "female";

export type CampaignCategory =
  | "vaccine"
  | "checkup"
  | "mental_health"
  | "nutrition";

/** Something a clinic can confirm and a family gets points for. */
export interface Campaign {
  id: string;
  name: string;
  /** Swahili label where natural */
  nameSw?: string;
  description: string;
  points: number;
  category: CampaignCategory;
  /** Who the visit is for. The points always go to the parent. */
  subject: "child" | "parent";
}

export interface Child {
  id: string;
  parentId: string;
  name: string;
  /** Date of birth, YYYY-MM-DD */
  dob: string;
  gender: Gender;
  /** Visits copied from the paper booklet when the family joined. They gave no points. */
  booklet: string[];
}

export type MilestoneStatus =
  | "complete"
  /** Claimed, but a supervisor decides first */
  | "in_review"
  | "overdue"
  | "upcoming"
  /** Has no due date: confirmed once, or never */
  | "open";

/** One visit of one child. Worked out from the date of birth and the claims, never stored. */
export interface Milestone {
  id: string;
  visitId: string;
  campaignId: string;
  childId: string;
  /** Age at the visit, such as "6 weeks" */
  age: string;
  status: MilestoneStatus;
  /** YYYY-MM-DD */
  dueDate: string;
  /** Day a clinic confirmed the visit; empty for entries from the booklet */
  recordedOn?: string;
}

export interface Parent {
  id: string;
  name: string;
  phone: string;
  /** Stands for the parent in clinic lists, so that these show no name */
  token: string;
  /** When the parent last opened the notices behind the bell */
  noticesSeenAt?: string;
}

// ---- Claims and redemptions: everything about points follows from these ----

export type ClaimStatus =
  /** The points are in the wallet */
  | "paid"
  /** The points wait for a supervisor */
  | "held"
  | "refused";

export interface ClaimDecision {
  outcome: "released" | "refused";
  /** Shown to the clinic and to the parent */
  reason: string;
  staffId: string;
  at: string;
}

/** A clinic's claim that a visit took place. */
export interface Claim {
  id: string;
  /** ISO datetime */
  date: string;
  facilityId: string;
  staffId: string;
  parentId: string;
  childId?: string;
  campaignId: string;
  /** Which visit of the child's schedule */
  visitId?: string;
  points: number;
  /** 0–100 */
  anomalyScore: number;
  /** Why the score is raised */
  reasons: string[];
  invoiceName?: string;
  status: ClaimStatus;
  decision?: ClaimDecision;
}

export interface Redemption {
  id: string;
  /** ISO datetime */
  date: string;
  parentId: string;
  partnerId: string;
  points: number;
  /** Demo voucher code; no partner accepts it */
  code: string;
}

export type TxnType = "earn" | "redeem" | "pending" | "refused";

/** One line of the wallet history. Worked out from claims and redemptions, never stored. */
export interface Transaction {
  id: string;
  type: TxnType;
  /** Milestone or partner label */
  label: string;
  childName?: string;
  /** Positive for earn, negative for redeem */
  points: number;
  /** Balance after this line; empty while the points are not in the wallet */
  balanceAfter?: number;
  date: string;
  /** The supervisor's reason, when there was a decision */
  reason?: string;
  code?: string;
}

export type RedemptionCategory =
  | "pharmacy"
  | "telemedicine"
  | "sha"
  | "voucher";

export interface Partner {
  id: string;
  name: string;
  category: RedemptionCategory;
  minRedemption: number;
}

// ---- Staff / clinic side --------------------------------------------------

export type StaffRole = "clinic_staff" | "mental_health_partner" | "supervisor";

export interface Facility {
  id: string;
  name: string;
  /** What this clinic does, and therefore may issue points for */
  categories: CampaignCategory[];
}

export interface StaffUser {
  id: string;
  name: string;
  role: StaffRole;
  /** Empty for supervisors, who belong to no clinic */
  facilityId?: string;
}

// ---- The whole demo -------------------------------------------------------

export interface DemoData {
  /** Day the sample data was made; all sample dates count back from it */
  startedOn: string;
  parents: Parent[];
  children: Child[];
  claims: Claim[];
  redemptions: Redemption[];
}
