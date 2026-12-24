import type {
  AuditEntry,
  Campaign,
  Child,
  Facility,
  FlaggedTransaction,
  Milestone,
  Parent,
  Partner,
  StaffUser,
  Transaction,
} from "@/shared/types";

// Reference "today" for the mock — keeps relative dates deterministic.
export const NOW = new Date("2026-05-30T09:00:00+03:00");

// ---------------------------------------------------------------------------
// Campaigns
// ---------------------------------------------------------------------------
export const campaigns: Campaign[] = [
  {
    id: "cmp_bcg",
    name: "BCG Vaccine",
    nameSw: "Chanjo ya BCG",
    description: "At-birth BCG immunization against tuberculosis.",
    points: 150,
    category: "vaccine",
  },
  {
    id: "cmp_6wk",
    name: "6-Week Immunization",
    nameSw: "Chanjo ya Wiki 6",
    description: "Pentavalent, polio & pneumococcal doses at six weeks.",
    points: 200,
    category: "vaccine",
  },
  {
    id: "cmp_prenatal",
    name: "Prenatal Check-In",
    nameSw: "Kliniki ya Wajawazito",
    description: "Scheduled antenatal clinic visit and screening.",
    points: 180,
    category: "checkup",
  },
  {
    id: "cmp_mh",
    name: "Mental Health Consult",
    nameSw: "Ushauri wa Afya ya Akili",
    description: "Counselling session with a registered mental-health partner.",
    points: 200,
    category: "mental_health",
  },
  {
    id: "cmp_vita",
    name: "Vitamin A",
    nameSw: "Vitamini A",
    description: "Vitamin A supplementation for under-fives.",
    points: 100,
    category: "nutrition",
  },
  {
    id: "cmp_delivery",
    name: "Skilled Delivery",
    nameSw: "Kujifungua Hospitalini",
    description: "Hospital birth attended by a skilled health worker.",
    points: 400,
    category: "checkup",
    invoiceRequiredAbove: 300,
  },
];

/** Global threshold above which a clinic event needs an invoice upload. */
export const INVOICE_THRESHOLD = 300;
/** Minimum points per redemption transaction. */
export const REDEMPTION_MIN = 100;
/** Days a parent must wait between mental-health consults. */
export const MH_COOLDOWN_DAYS = 14;

// ---------------------------------------------------------------------------
// Parents
// ---------------------------------------------------------------------------
export const parents: Parent[] = [
  {
    id: "par_amina",
    name: "Amina Wanjiku",
    phone: "+254712345678",
    nationalId: "29381756",
    walletPoints: 1240,
    kycStatus: "verified",
    // ~11.5 months ago → triggers the expiry warning
    oldestPointsDate: "2025-06-12T10:00:00+03:00",
    // 10 days ago → MH consult on cooldown
    lastMentalHealthConsult: "2026-05-20T14:30:00+03:00",
  },
  {
    id: "par_james",
    name: "James Otieno",
    phone: "+254723456789",
    nationalId: "31562094",
    walletPoints: 760,
    kycStatus: "verified",
    oldestPointsDate: "2026-02-01T10:00:00+03:00",
  },
];

// ---------------------------------------------------------------------------
// Children (3 total)
// ---------------------------------------------------------------------------
export const children: Child[] = [
  {
    id: "chd_zawadi",
    parentId: "par_amina",
    name: "Zawadi Wanjiku",
    dob: "2025-11-10",
    gender: "female",
    healthScore: 82,
    lastActivity: "2026-05-18T11:00:00+03:00",
  },
  {
    id: "chd_baraka",
    parentId: "par_amina",
    name: "Baraka Wanjiku",
    dob: "2022-03-04",
    gender: "male",
    healthScore: 64,
    lastActivity: "2026-04-30T09:20:00+03:00",
  },
  {
    id: "chd_neema",
    parentId: "par_james",
    name: "Neema Otieno",
    dob: "2024-08-22",
    gender: "female",
    healthScore: 48,
    lastActivity: "2026-05-10T15:45:00+03:00",
  },
];

// ---------------------------------------------------------------------------
// Milestones (per child)
// ---------------------------------------------------------------------------
export const milestones: Milestone[] = [
  // Zawadi
  { id: "ms_1", campaignId: "cmp_bcg", childId: "chd_zawadi", status: "complete", dueDate: "2025-11-12" },
  { id: "ms_2", campaignId: "cmp_6wk", childId: "chd_zawadi", status: "complete", dueDate: "2025-12-22" },
  { id: "ms_3", campaignId: "cmp_vita", childId: "chd_zawadi", status: "upcoming", dueDate: "2026-06-10" },
  { id: "ms_4", campaignId: "cmp_mh", childId: "chd_zawadi", status: "upcoming", dueDate: "2026-06-20" },
  // Baraka
  { id: "ms_5", campaignId: "cmp_vita", childId: "chd_baraka", status: "overdue", dueDate: "2026-05-15" },
  { id: "ms_6", campaignId: "cmp_6wk", childId: "chd_baraka", status: "complete", dueDate: "2022-04-15" },
  { id: "ms_7", campaignId: "cmp_mh", childId: "chd_baraka", status: "upcoming", dueDate: "2026-06-28" },
  // Neema
  { id: "ms_8", campaignId: "cmp_6wk", childId: "chd_neema", status: "overdue", dueDate: "2026-05-02" },
  { id: "ms_9", campaignId: "cmp_vita", childId: "chd_neema", status: "upcoming", dueDate: "2026-06-05" },
  { id: "ms_10", campaignId: "cmp_bcg", childId: "chd_neema", status: "complete", dueDate: "2024-08-24" },
];

// ---------------------------------------------------------------------------
// Transactions (10, mixing earns + redemptions)
// ---------------------------------------------------------------------------
export const transactions: Transaction[] = [
  { id: "txn_01", parentId: "par_amina", childId: "chd_zawadi", type: "earn", label: "BCG Vaccine", points: 150, balanceAfter: 150, date: "2025-11-12T10:15:00+03:00", category: "vaccine" },
  { id: "txn_02", parentId: "par_amina", childId: "chd_zawadi", type: "earn", label: "6-Week Immunization", points: 200, balanceAfter: 350, date: "2025-12-22T09:40:00+03:00", category: "vaccine" },
  { id: "txn_03", parentId: "par_amina", type: "redeem", label: "Dawa Mfano Pharmacy", points: -120, balanceAfter: 230, date: "2026-01-08T16:05:00+03:00", category: "pharmacy" },
  { id: "txn_04", parentId: "par_amina", childId: "chd_baraka", type: "earn", label: "Prenatal Check-In", points: 180, balanceAfter: 410, date: "2026-02-14T11:25:00+03:00", category: "checkup" },
  { id: "txn_05", parentId: "par_amina", type: "earn", label: "Mental Health Consult", points: 200, balanceAfter: 610, date: "2026-03-02T13:10:00+03:00", category: "mental_health" },
  { id: "txn_06", parentId: "par_amina", type: "redeem", label: "Mfano Chemist", points: -150, balanceAfter: 460, date: "2026-03-20T10:00:00+03:00", category: "pharmacy" },
  { id: "txn_07", parentId: "par_amina", childId: "chd_zawadi", type: "earn", label: "Skilled Delivery", points: 400, balanceAfter: 860, date: "2026-04-05T08:30:00+03:00", category: "checkup" },
  { id: "txn_08", parentId: "par_amina", type: "earn", label: "Vitamin A", points: 100, balanceAfter: 960, date: "2026-04-22T14:50:00+03:00", category: "nutrition" },
  { id: "txn_09", parentId: "par_amina", type: "earn", label: "Mental Health Consult", points: 200, balanceAfter: 1160, date: "2026-05-20T14:30:00+03:00", category: "mental_health" },
  { id: "txn_10", parentId: "par_amina", type: "pending", label: "SHA contribution — pending", points: 80, balanceAfter: 1240, date: "2026-05-28T12:00:00+03:00", category: "checkup" },
  // James (running balance independent)
  { id: "txn_11", parentId: "par_james", childId: "chd_neema", type: "earn", label: "BCG Vaccine", points: 150, balanceAfter: 150, date: "2024-08-24T10:00:00+03:00", category: "vaccine" },
  { id: "txn_12", parentId: "par_james", type: "earn", label: "Prenatal Check-In", points: 180, balanceAfter: 330, date: "2025-12-10T09:00:00+03:00", category: "checkup" },
  { id: "txn_13", parentId: "par_james", type: "redeem", label: "Duka la Dawa Mfano", points: -100, balanceAfter: 230, date: "2026-03-15T15:30:00+03:00", category: "pharmacy" },
  { id: "txn_14", parentId: "par_james", type: "earn", label: "Vitamin A", points: 100, balanceAfter: 330, date: "2026-04-18T11:10:00+03:00", category: "nutrition" },
  { id: "txn_15", parentId: "par_james", type: "earn", label: "6-Week Immunization", points: 200, balanceAfter: 530, date: "2026-05-06T13:20:00+03:00", category: "vaccine" },
];

// ---------------------------------------------------------------------------
// Redemption partners (3 per category). All names are invented: "mfano" is
// Swahili for "example". Use a real name only after its owner has agreed.
// ---------------------------------------------------------------------------
export const partners: Partner[] = [
  { id: "ptn_dawa_mfano", name: "Dawa Mfano Pharmacy", category: "pharmacy", minRedemption: 100 },
  { id: "ptn_mfano_chemist", name: "Mfano Chemist", category: "pharmacy", minRedemption: 100 },
  { id: "ptn_duka_la_dawa", name: "Duka la Dawa Mfano", category: "pharmacy", minRedemption: 120 },
  { id: "ptn_daktari_mfano", name: "Daktari Mfano Online", category: "telemedicine", minRedemption: 150 },
  { id: "ptn_mfano_telecare", name: "Mfano Telecare", category: "telemedicine", minRedemption: 150 },
  { id: "ptn_mfano_video", name: "Mfano Video Clinic", category: "telemedicine", minRedemption: 200 },
  { id: "ptn_sha_own", name: "Own SHA contribution", category: "sha", minRedemption: 300 },
  { id: "ptn_sha_relative", name: "SHA contribution for a relative", category: "sha", minRedemption: 250 },
  { id: "ptn_sha_savings", name: "Savings for the next SHA payment", category: "sha", minRedemption: 200 },
  { id: "ptn_mfano_supermarket", name: "Mfano Supermarket", category: "voucher", minRedemption: 100 },
  { id: "ptn_mfano_airtime", name: "Mfano Airtime", category: "voucher", minRedemption: 100 },
  { id: "ptn_soko_mfano", name: "Soko Mfano Groceries", category: "voucher", minRedemption: 150 },
];

// ---------------------------------------------------------------------------
// Staff side. The clinics and their staff are invented too.
// ---------------------------------------------------------------------------
export const facilities: Facility[] = [
  { id: "fac_clinic", name: "Mfano Mother & Child Clinic" },
  { id: "fac_counselling", name: "Mfano Counselling Centre" },
];

export const staff: StaffUser[] = [
  {
    id: "stf_grace",
    name: "Grace Achieng",
    email: "grace@clinic.example",
    role: "clinic_staff",
    facilityId: "fac_clinic",
  },
  {
    id: "stf_daniel",
    name: "Daniel Mwangi",
    email: "daniel@counselling.example",
    role: "mental_health_partner",
    facilityId: "fac_counselling",
  },
  {
    id: "stf_faith",
    name: "Faith Kamau",
    email: "faith@clinic.example",
    role: "clinic_staff",
    facilityId: "fac_clinic",
  },
];

export const auditEntries: AuditEntry[] = [
  { id: "aud_01", timestamp: "2026-05-29T08:12:00+03:00", staffId: "stf_grace", staffName: "Grace Achieng", patientToken: "PT-9X4K2", campaign: "6-Week Immunization", points: 200, anomalyScore: 12 },
  { id: "aud_02", timestamp: "2026-05-29T09:40:00+03:00", staffId: "stf_grace", staffName: "Grace Achieng", patientToken: "PT-7H1M9", campaign: "BCG Vaccine", points: 150, anomalyScore: 28 },
  { id: "aud_03", timestamp: "2026-05-29T10:05:00+03:00", staffId: "stf_faith", staffName: "Faith Kamau", patientToken: "PT-2K8L4", campaign: "Skilled Delivery", points: 400, anomalyScore: 44 },
  { id: "aud_04", timestamp: "2026-05-29T11:20:00+03:00", staffId: "stf_grace", staffName: "Grace Achieng", patientToken: "PT-5R3T1", campaign: "Vitamin A", points: 100, anomalyScore: 61 },
  { id: "aud_05", timestamp: "2026-05-29T12:55:00+03:00", staffId: "stf_faith", staffName: "Faith Kamau", patientToken: "PT-8B6N2", campaign: "Prenatal Check-In", points: 180, anomalyScore: 74 },
  { id: "aud_06", timestamp: "2026-05-30T08:02:00+03:00", staffId: "stf_grace", staffName: "Grace Achieng", patientToken: "PT-1Z9Q7", campaign: "6-Week Immunization", points: 200, anomalyScore: 19 },
  { id: "aud_07", timestamp: "2026-05-30T08:48:00+03:00", staffId: "stf_grace", staffName: "Grace Achieng", patientToken: "PT-4W2E8", campaign: "Vitamin A", points: 100, anomalyScore: 33 },
];

export const disputes: FlaggedTransaction[] = [
  {
    id: "dsp_01",
    flagType: "Velocity spike",
    date: "2026-05-29T12:55:00+03:00",
    riskScore: 74,
    status: "under_review",
    facilityId: "fac_clinic",
    patientToken: "PT-8B6N2",
    timeline: [
      { label: "Flag raised by engine", at: "2026-05-29T12:55:00+03:00", done: true },
      { label: "Points frozen in escrow", at: "2026-05-29T12:56:00+03:00", done: true },
      { label: "Preliminary review (48h window)", at: "2026-05-30T12:55:00+03:00", done: false },
      { label: "Super-admin escalation", at: "2026-05-31T12:55:00+03:00", done: false },
    ],
  },
  {
    id: "dsp_02",
    flagType: "Same-staff pattern",
    date: "2026-05-28T15:10:00+03:00",
    riskScore: 58,
    status: "cleared",
    facilityId: "fac_clinic",
    patientToken: "PT-3M5K9",
    timeline: [
      { label: "Flag raised by engine", at: "2026-05-28T15:10:00+03:00", done: true },
      { label: "Points frozen in escrow", at: "2026-05-28T15:11:00+03:00", done: true },
      { label: "Preliminary review (48h window)", at: "2026-05-29T09:00:00+03:00", done: true },
      { label: "Cleared — points released", at: "2026-05-29T09:30:00+03:00", done: true },
    ],
  },
  {
    id: "dsp_03",
    flagType: "Duplicate milestone",
    date: "2026-05-27T10:00:00+03:00",
    riskScore: 88,
    status: "suspended",
    facilityId: "fac_clinic",
    patientToken: "PT-6P2D4",
    timeline: [
      { label: "Flag raised by engine", at: "2026-05-27T10:00:00+03:00", done: true },
      { label: "Points frozen in escrow", at: "2026-05-27T10:01:00+03:00", done: true },
      { label: "Preliminary review (48h window)", at: "2026-05-28T10:00:00+03:00", done: true },
      { label: "Super-admin escalation — suspended", at: "2026-05-29T10:00:00+03:00", done: true },
    ],
  },
];
