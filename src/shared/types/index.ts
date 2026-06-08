// ---------------------------------------------------------------------------
// Core domain types for Afya Pochi
// ---------------------------------------------------------------------------

export type Gender = "male" | "female";

export type CampaignCategory =
  | "vaccine"
  | "checkup"
  | "mental_health"
  | "nutrition";

export interface Campaign {
  id: string;
  name: string;
  /** Swahili label where natural */
  nameSw?: string;
  description: string;
  points: number;
  category: CampaignCategory;
  /** Events above this point value require an invoice upload */
  invoiceRequiredAbove?: number;
}

export type MilestoneStatus = "complete" | "overdue" | "upcoming";

export interface Milestone {
  id: string;
  campaignId: string;
  childId: string;
  status: MilestoneStatus;
  /** ISO date */
  dueDate: string;
}

export interface Child {
  id: string;
  parentId: string;
  name: string;
  /** ISO date of birth */
  dob: string;
  gender: Gender;
  /** 0–100 */
  healthScore: number;
  lastActivity: string;
}

export type KycStatus = "unverified" | "in_progress" | "verified";

export interface Parent {
  id: string;
  name: string;
  phone: string;
  nationalId: string;
  /** Wellness points — pegged 1 pt = KES 1. Children never hold a wallet. */
  walletPoints: number;
  kycStatus: KycStatus;
  /** ISO date of the oldest unspent points batch — drives the expiry warning */
  oldestPointsDate: string;
  /** ISO datetime of the parent's last mental-health consult, if any */
  lastMentalHealthConsult?: string;
}

export type TxnType = "earn" | "redeem" | "pending";

export interface Transaction {
  id: string;
  parentId: string;
  childId?: string;
  type: TxnType;
  /** Milestone or partner label */
  label: string;
  /** Positive for earn, negative for redeem */
  points: number;
  balanceAfter: number;
  date: string; // ISO datetime
  category?: string;
}

export interface Partner {
  id: string;
  name: string;
  category: RedemptionCategory;
  minRedemption: number;
}

export type RedemptionCategory =
  | "pharmacy"
  | "telemedicine"
  | "nhif"
  | "voucher";

// ---- Staff / clinic side --------------------------------------------------

export type StaffRole = "clinic_staff" | "mental_health_partner";

export interface Facility {
  id: string;
  name: string;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole;
  facilityId: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  staffId: string;
  staffName: string;
  patientToken: string;
  campaign: string;
  points: number;
  /** 0–100 */
  anomalyScore: number;
}

export type DisputeStatus = "under_review" | "cleared" | "suspended";

export interface DisputeTimelineStep {
  label: string;
  at: string;
  done: boolean;
}

export interface FlaggedTransaction {
  id: string;
  flagType: string;
  date: string;
  riskScore: number;
  status: DisputeStatus;
  facilityId: string;
  patientToken: string;
  timeline: DisputeTimelineStep[];
}

// ---- Gemini health report (mocked) ---------------------------------------

export interface HealthReport {
  health_score: number;
  health_summary: string;
  lifestyle_recommendations: string[];
  next_milestone_points: number;
}

export type AppRole = "patient" | "staff";
