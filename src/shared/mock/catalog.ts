import type { Campaign, Facility, Partner, StaffUser } from "@/shared/types";

// ---------------------------------------------------------------------------
// Numbers behind the rules
// ---------------------------------------------------------------------------

/** Events above this many points need an invoice. */
export const INVOICE_THRESHOLD = 300;
/** Claims with this anomaly score or more are held for the supervisor. */
export const REVIEW_THRESHOLD = 50;
/** Hours a supervisor has to decide on a held claim. */
export const REVIEW_HOURS = 48;
/** Fewest points in one redemption. */
export const REDEMPTION_MIN = 100;
/** Days between two mental-health consults of a parent. */
export const MH_COOLDOWN_DAYS = 14;
/** Prenatal check-ins closer together than this count as a repeat. */
export const PRENATAL_GAP_DAYS = 14;
/** Unspent points older than this raise the wallet warning. */
export const OLD_POINTS_MONTHS = 11;
/** One person issuing a larger share of a clinic's points than this raises an alert. */
export const CONCENTRATION_LIMIT = 0.3;

// ---------------------------------------------------------------------------
// Campaigns. What belongs to which age is in shared/lib/schedule.ts.
// The point values are samples.
// ---------------------------------------------------------------------------
export const campaigns: Campaign[] = [
  {
    id: "cmp_birth",
    name: "Birth Vaccines",
    nameSw: "Chanjo za Kuzaliwa",
    description: "BCG against tuberculosis and the first polio drops.",
    points: 150,
    category: "vaccine",
    subject: "child",
  },
  {
    id: "cmp_6wk",
    name: "6-Week Immunization",
    nameSw: "Chanjo ya Wiki 6",
    description: "First pentavalent, pneumococcal and rotavirus doses, and polio drops.",
    points: 200,
    category: "vaccine",
    subject: "child",
  },
  {
    id: "cmp_10wk",
    name: "10-Week Immunization",
    nameSw: "Chanjo ya Wiki 10",
    description: "Second pentavalent, pneumococcal and rotavirus doses, and polio drops.",
    points: 200,
    category: "vaccine",
    subject: "child",
  },
  {
    id: "cmp_14wk",
    name: "14-Week Immunization",
    nameSw: "Chanjo ya Wiki 14",
    description: "Third pentavalent, pneumococcal and rotavirus doses, polio drops and the first polio injection.",
    points: 200,
    category: "vaccine",
    subject: "child",
  },
  {
    id: "cmp_9mo",
    name: "9-Month Immunization",
    nameSw: "Chanjo ya Miezi 9",
    description: "First measles-rubella dose, typhoid vaccine and the second polio injection.",
    points: 200,
    category: "vaccine",
    subject: "child",
  },
  {
    id: "cmp_18mo",
    name: "18-Month Immunization",
    nameSw: "Chanjo ya Miezi 18",
    description: "Second measles-rubella dose.",
    points: 150,
    category: "vaccine",
    subject: "child",
  },
  {
    id: "cmp_hpv",
    name: "HPV Vaccine",
    nameSw: "Chanjo ya HPV",
    description: "One dose against cervical cancer, for girls.",
    points: 150,
    category: "vaccine",
    subject: "child",
  },
  {
    id: "cmp_vita",
    name: "Vitamin A",
    nameSw: "Vitamini A",
    description: "A dose every six months, from 6 months until the fifth birthday.",
    points: 100,
    category: "nutrition",
    subject: "child",
  },
  {
    id: "cmp_delivery",
    name: "Skilled Delivery",
    nameSw: "Kujifungua Hospitalini",
    description: "Birth attended by a skilled health worker. Once per child.",
    points: 400,
    category: "checkup",
    subject: "child",
  },
  {
    id: "cmp_prenatal",
    name: "Prenatal Check-In",
    nameSw: "Kliniki ya Wajawazito",
    description: "Scheduled antenatal clinic visit and screening.",
    points: 180,
    category: "checkup",
    subject: "parent",
  },
  {
    id: "cmp_mh",
    name: "Mental Health Consult",
    nameSw: "Ushauri wa Afya ya Akili",
    description: "Counselling session for the parent with a mental-health partner.",
    points: 200,
    category: "mental_health",
    subject: "parent",
  },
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
  {
    id: "fac_clinic",
    name: "Mfano Mother & Child Clinic",
    categories: ["vaccine", "checkup", "nutrition"],
  },
  {
    id: "fac_counselling",
    name: "Mfano Counselling Centre",
    categories: ["mental_health"],
  },
];

export const staff: StaffUser[] = [
  { id: "stf_grace", name: "Grace Achieng", role: "clinic_staff", facilityId: "fac_clinic" },
  { id: "stf_faith", name: "Faith Kamau", role: "clinic_staff", facilityId: "fac_clinic" },
  { id: "stf_peter", name: "Peter Njuguna", role: "clinic_staff", facilityId: "fac_clinic" },
  { id: "stf_lucy", name: "Lucy Atieno", role: "clinic_staff", facilityId: "fac_clinic" },
  { id: "stf_daniel", name: "Daniel Mwangi", role: "mental_health_partner", facilityId: "fac_counselling" },
  { id: "stf_esther", name: "Esther Naliaka", role: "mental_health_partner", facilityId: "fac_counselling" },
  { id: "stf_mercy", name: "Mercy Chelimo", role: "supervisor" },
];
