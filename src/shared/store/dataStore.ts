import { create } from "zustand";
import type {
  AppRole,
  AuditEntry,
  Campaign,
  Child,
  FlaggedTransaction,
  Gender,
  HealthReport,
  Milestone,
  Parent,
  Partner,
  StaffUser,
  Transaction,
} from "@/shared/types";
import {
  auditEntries as seedAudit,
  campaigns as seedCampaigns,
  children as seedChildren,
  disputes as seedDisputes,
  facilities,
  INVOICE_THRESHOLD,
  milestones as seedMilestones,
  parents as seedParents,
  partners,
  staff,
  transactions as seedTxns,
} from "@/shared/mock/seed";

let idSeq = 1000;
const nextId = (prefix: string) => `${prefix}_${++idSeq}`;

/** Deterministic-ish anomaly scoring used for both preview and submission. */
export function computeAnomaly(input: {
  points: number;
  sameStaffTodayCount: number;
  duplicateMilestone: boolean;
}): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 8;
  if (input.points > INVOICE_THRESHOLD) {
    score += 28;
    reasons.push("High-value event (>300 pts)");
  }
  if (input.sameStaffTodayCount >= 5) {
    score += 22;
    reasons.push("Same staff has issued many events today");
  } else if (input.sameStaffTodayCount >= 3) {
    score += 12;
  }
  if (input.duplicateMilestone) {
    score += 34;
    reasons.push("Milestone already completed for this child");
  }
  return { score: Math.min(score, 100), reasons };
}

interface IssueInput {
  parentId: string;
  childId: string;
  campaignId: string;
  staffId: string;
}

interface DataState {
  // session
  role: AppRole | null;
  activeParentId: string | null;
  staffUser: StaffUser | null;

  // collections
  parents: Parent[];
  children: Child[];
  campaigns: Campaign[];
  milestones: Milestone[];
  transactions: Transaction[];
  partners: Partner[];
  auditEntries: AuditEntry[];
  disputes: FlaggedTransaction[];

  // session actions
  setRole: (role: AppRole | null) => void;
  setActiveParent: (id: string) => void;
  staffLogin: (email: string) => StaffUser | null;
  staffLogout: () => void;

  // patient actions
  addChild: (
    parentId: string,
    data: { name: string; dob: string; gender: Gender },
  ) => Child;
  createParent: (data: {
    name: string;
    phone: string;
    nationalId: string;
  }) => Parent;
  redeemPoints: (
    parentId: string,
    partner: Partner,
    amount: number,
  ) => { ok: boolean; error?: string };

  // staff actions
  issuePoints: (input: IssueInput) => {
    ok: boolean;
    pointsIssued: number;
    childName: string;
    anomalyScore: number;
  };

  // helpers
  staffTodayCount: (staffId: string) => number;
}

export const useDataStore = create<DataState>((set, get) => ({
  role: null,
  activeParentId: "par_amina",
  staffUser: null,

  parents: seedParents,
  children: seedChildren,
  campaigns: seedCampaigns,
  milestones: seedMilestones,
  transactions: seedTxns,
  partners,
  auditEntries: seedAudit,
  disputes: seedDisputes,

  setRole: (role) => set({ role }),
  setActiveParent: (id) => set({ activeParentId: id }),

  staffLogin: (email) => {
    const found =
      staff.find((s) => s.email.toLowerCase() === email.toLowerCase().trim()) ??
      staff[0];
    set({ staffUser: found, role: "staff" });
    return found;
  },
  staffLogout: () => set({ staffUser: null }),

  addChild: (parentId, data) => {
    const child: Child = {
      id: nextId("chd"),
      parentId,
      name: data.name,
      dob: data.dob,
      gender: data.gender,
      healthScore: 75,
      lastActivity: new Date().toISOString(),
    };
    set((s) => ({ children: [...s.children, child] }));
    return child;
  },

  createParent: (data) => {
    const parent: Parent = {
      id: nextId("par"),
      name: data.name,
      phone: data.phone,
      nationalId: data.nationalId,
      walletPoints: 0,
      kycStatus: "in_progress",
      oldestPointsDate: new Date().toISOString(),
    };
    set((s) => ({ parents: [...s.parents, parent], activeParentId: parent.id }));
    return parent;
  },

  redeemPoints: (parentId, partner, amount) => {
    const parent = get().parents.find((p) => p.id === parentId);
    if (!parent) return { ok: false, error: "Account not found" };
    if (amount < partner.minRedemption)
      return {
        ok: false,
        error: `Minimum for ${partner.name} is ${partner.minRedemption} pts`,
      };
    if (amount > parent.walletPoints)
      return { ok: false, error: "Insufficient balance" };

    const balanceAfter = parent.walletPoints - amount;
    const txn: Transaction = {
      id: nextId("txn"),
      parentId,
      type: "redeem",
      label: partner.name,
      points: -amount,
      balanceAfter,
      date: new Date().toISOString(),
      category: partner.category,
    };
    set((s) => ({
      parents: s.parents.map((p) =>
        p.id === parentId ? { ...p, walletPoints: balanceAfter } : p,
      ),
      transactions: [...s.transactions, txn],
    }));
    return { ok: true };
  },

  issuePoints: ({ parentId, childId, campaignId, staffId }) => {
    const state = get();
    const parent = state.parents.find((p) => p.id === parentId)!;
    const child = state.children.find((c) => c.id === childId)!;
    const campaign = state.campaigns.find((c) => c.id === campaignId)!;
    const staffMember = staff.find((s) => s.id === staffId);

    const duplicate = state.milestones.some(
      (m) =>
        m.childId === childId &&
        m.campaignId === campaignId &&
        m.status === "complete",
    );
    const { score } = computeAnomaly({
      points: campaign.points,
      sameStaffTodayCount: state.staffTodayCount(staffId),
      duplicateMilestone: duplicate,
    });

    const balanceAfter = parent.walletPoints + campaign.points;
    const txn: Transaction = {
      id: nextId("txn"),
      parentId,
      childId,
      type: "earn",
      label: campaign.name,
      points: campaign.points,
      balanceAfter,
      date: new Date().toISOString(),
      category: campaign.category,
    };
    const audit: AuditEntry = {
      id: nextId("aud"),
      timestamp: new Date().toISOString(),
      staffId,
      staffName: staffMember?.name ?? "Staff",
      patientToken: `PT-${parent.id.slice(-5).toUpperCase()}`,
      campaign: campaign.name,
      points: campaign.points,
      anomalyScore: score,
    };

    // mark/insert the milestone as complete
    const existing = state.milestones.find(
      (m) => m.childId === childId && m.campaignId === campaignId,
    );
    const updatedMilestones = existing
      ? state.milestones.map((m) =>
          m.id === existing.id ? { ...m, status: "complete" as const } : m,
        )
      : [
          ...state.milestones,
          {
            id: nextId("ms"),
            campaignId,
            childId,
            status: "complete" as const,
            dueDate: new Date().toISOString(),
          },
        ];

    set((s) => ({
      parents: s.parents.map((p) =>
        p.id === parentId ? { ...p, walletPoints: balanceAfter } : p,
      ),
      transactions: [...s.transactions, txn],
      auditEntries: [audit, ...s.auditEntries],
      milestones: updatedMilestones,
    }));

    return {
      ok: true,
      pointsIssued: campaign.points,
      childName: child.name,
      anomalyScore: score,
    };
  },

  staffTodayCount: (staffId) => {
    const today = new Date().toISOString().slice(0, 10);
    return get().auditEntries.filter(
      (a) => a.staffId === staffId && a.timestamp.slice(0, 10) === today,
    ).length;
  },
}));

export { facilities };

/** Mocked Gemini health-report generator. */
export function generateHealthReport(child: Child): Promise<HealthReport> {
  const reports: Record<string, HealthReport> = {
    high: {
      health_score: 82,
      health_summary:
        "Zawadi is thriving — immunizations are on schedule and growth markers are healthy. Endelea na kazi nzuri ya kumlea vizuri!",
      lifestyle_recommendations: [
        "Continue exclusive breastfeeding",
        "Keep the next Vitamin A date",
        "Maintain weekly growth monitoring",
      ],
      next_milestone_points: 100,
    },
    mid: {
      health_score: 64,
      health_summary:
        "Baraka is doing fairly well but a Vitamin A dose is overdue. Booking the visit this week will lift the wellness score.",
      lifestyle_recommendations: [
        "Book the overdue Vitamin A clinic",
        "Add iron-rich foods to meals",
        "Schedule a dental check",
      ],
      next_milestone_points: 100,
    },
    low: {
      health_score: 48,
      health_summary:
        "Neema's 6-week immunization is overdue, which lowers her score. A clinic visit soon would protect her and earn 200 points.",
      lifestyle_recommendations: [
        "Complete the overdue 6-week immunization",
        "Attend a growth-monitoring visit",
        "Review feeding with a nutritionist",
      ],
      next_milestone_points: 200,
    },
  };
  const bucket =
    child.healthScore > 70 ? "high" : child.healthScore >= 40 ? "mid" : "low";
  return new Promise((resolve) =>
    setTimeout(() => resolve(reports[bucket]), 2000),
  );
}
