import type { ClaimStatus, StaffRole } from "@/shared/types";

/** How roles and claims are named and coloured in the staff portal. */
export const roleMeta = {
  clinic_staff: { label: "Clinic Staff", tone: "brand" },
  mental_health_partner: { label: "Mental Health Partner", tone: "blue" },
  supervisor: { label: "Supervisor", tone: "amber" },
} as const satisfies Record<StaffRole, { label: string; tone: string }>;

export const claimMeta = {
  paid: { label: "Paid", tone: "green" },
  held: { label: "On hold", tone: "amber" },
  refused: { label: "Refused", tone: "red" },
} as const satisfies Record<ClaimStatus, { label: string; tone: string }>;
