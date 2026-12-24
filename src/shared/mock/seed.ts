import type { Child, DemoData, Gender, Parent } from "@/shared/types";
import { patientToken } from "@/shared/lib/codes";
import { addDays, toDate, toDay } from "@/shared/lib/dates";
import { decideClaim, recordClaim, redeem } from "@/shared/lib/points";
import { dueDate, VISITS } from "@/shared/lib/schedule";

/**
 * The sample families and what happened to them so far. All people are
 * invented, and their phone numbers start with 0199, which is set aside for
 * tests. Every date counts back from today, so the demo never gets old.
 */
interface SampleFamily {
  id: string;
  name: string;
  /** Joined this many days ago. Earlier visits are only in the paper booklet. */
  joined: number;
  children: { id: string; name: string; gender: Gender; ageInDays: number }[];
}

const families: SampleFamily[] = [
  {
    id: "par_amina",
    name: "Amina Wanjiku",
    joined: 390,
    children: [
      { id: "chd_zawadi", name: "Zawadi Wanjiku", gender: "female", ageInDays: 172 },
      { id: "chd_baraka", name: "Baraka Wanjiku", gender: "male", ageInDays: 1475 },
    ],
  },
  {
    id: "par_james",
    name: "James Otieno",
    joined: 330,
    children: [{ id: "chd_neema", name: "Neema Otieno", gender: "female", ageInDays: 590 }],
  },
  {
    id: "par_mary",
    name: "Mary Chebet",
    joined: 90,
    children: [{ id: "chd_brian", name: "Brian Chebet", gender: "male", ageInDays: 51 }],
  },
  {
    id: "par_hassan",
    name: "Hassan Abdi",
    joined: 90,
    children: [{ id: "chd_ifrah", name: "Ifrah Abdi", gender: "female", ageInDays: 80 }],
  },
  {
    id: "par_ruth",
    name: "Ruth Moraa",
    joined: 70,
    children: [{ id: "chd_caleb", name: "Caleb Moraa", gender: "male", ageInDays: 107 }],
  },
  {
    id: "par_joseph",
    name: "Joseph Kilonzo",
    joined: 12,
    children: [{ id: "chd_mwende", name: "Mwende Kilonzo", gender: "female", ageInDays: 10 }],
  },
  {
    id: "par_lilian",
    name: "Lilian Akinyi",
    joined: 60,
    children: [{ id: "chd_joy", name: "Joy Akinyi", gender: "female", ageInDays: 52 }],
  },
  {
    id: "par_samuel",
    name: "Samuel Kariuki",
    joined: 20,
    children: [{ id: "chd_wambui", name: "Wambui Kariuki", gender: "female", ageInDays: 9 }],
  },
  {
    id: "par_fatuma",
    name: "Fatuma Said",
    joined: 150,
    children: [{ id: "chd_omar", name: "Omar Said", gender: "male", ageInDays: 300 }],
  },
  {
    id: "par_dennis",
    name: "Dennis Barasa",
    joined: 200,
    children: [{ id: "chd_nekesa", name: "Nekesa Barasa", gender: "female", ageInDays: 560 }],
  },
  {
    id: "par_janet",
    name: "Janet Nyambura",
    joined: 200,
    children: [{ id: "chd_ian", name: "Ian Nyambura", gender: "male", ageInDays: 120 }],
  },
  {
    id: "par_paul",
    name: "Paul Lekishon",
    joined: 210,
    children: [{ id: "chd_naserian", name: "Naserian Lekishon", gender: "female", ageInDays: 745 }],
  },
  {
    id: "par_halima",
    name: "Halima Juma",
    joined: 110,
    children: [{ id: "chd_rehema", name: "Rehema Juma", gender: "female", ageInDays: 30 }],
  },
  {
    id: "par_victor",
    name: "Victor Mutua",
    joined: 40,
    children: [{ id: "chd_mutheu", name: "Mutheu Mutua", gender: "female", ageInDays: 3662 }],
  },
  {
    id: "par_caroline",
    name: "Caroline Jepkorir",
    joined: 140,
    children: [{ id: "chd_kibet", name: "Kibet Jepkorir", gender: "male", ageInDays: 200 }],
  },
  // Expecting her first child.
  { id: "par_beatrice", name: "Beatrice Wairimu", joined: 64, children: [] },
  {
    id: "par_george",
    name: "George Onyango",
    joined: 55,
    children: [{ id: "chd_akoth", name: "Akoth Onyango", gender: "female", ageInDays: 47 }],
  },
  {
    id: "par_zainab",
    name: "Zainab Mwinyi",
    joined: 105,
    children: [{ id: "chd_salim", name: "Salim Mwinyi", gender: "male", ageInDays: 100 }],
  },
  {
    id: "par_philip",
    name: "Philip Rotich",
    joined: 15,
    children: [{ id: "chd_chela", name: "Chela Rotich", gender: "female", ageInDays: 2 }],
  },
];

/** Something that happened a number of days ago, at a time of that day. */
interface SampleEvent {
  daysAgo: number;
  time: string;
  apply: (data: DemoData, at: Date) => DemoData;
}

/** A sample event follows the same rules as a click. tests/seed.test.ts checks that none is refused. */
const next = (
  data: DemoData,
  result: { ok: true; data: DemoData } | { ok: false },
) => (result.ok ? result.data : data);

const visit = (
  daysAgo: number,
  time: string,
  staffId: string,
  childId: string,
  visitId: string,
): SampleEvent => ({
  daysAgo,
  time,
  apply: (data, at) =>
    next(
      data,
      recordClaim(
        data,
        {
          staffId,
          parentId: families.find((f) => f.children.some((c) => c.id === childId))!.id,
          childId,
          visitId,
          campaignId: VISITS.find((v) => v.id === visitId)!.campaignId,
          invoiceName: "sample-invoice.pdf",
        },
        at,
      ),
    ),
});

const parentVisit =
  (campaignId: string) =>
  (daysAgo: number, time: string, staffId: string, parentId: string): SampleEvent => ({
    daysAgo,
    time,
    apply: (data, at) =>
      next(data, recordClaim(data, { staffId, parentId, campaignId }, at)),
  });
const prenatal = parentVisit("cmp_prenatal");
const consult = parentVisit("cmp_mh");

/** The supervisor decides about the claim that has waited longest. */
const decision = (
  daysAgo: number,
  time: string,
  outcome: "released" | "refused",
  reason: string,
): SampleEvent => ({
  daysAgo,
  time,
  apply: (data, at) => {
    const claimId = data.claims.find((c) => c.status === "held")?.id ?? "";
    return next(
      data,
      decideClaim(data, { staffId: "stf_mercy", claimId, outcome, reason }, at),
    );
  },
});

const redemption = (
  daysAgo: number,
  time: string,
  parentId: string,
  partnerId: string,
  points: number,
): SampleEvent => ({
  daysAgo,
  time,
  apply: (data, at) => next(data, redeem(data, { parentId, partnerId, points }, at)),
});

/** Oldest first. */
export const sampleEvents: SampleEvent[] = [
  // Amina joins while expecting Zawadi. Some of these points are 11 months old by now.
  prenatal(358, "09:20", "stf_grace", "par_amina"),
  visit(357, "09:40", "stf_grace", "chd_baraka", "vita36"),
  visit(312, "10:05", "stf_peter", "chd_neema", "m9"),
  prenatal(310, "11:15", "stf_lucy", "par_amina"),
  redemption(240, "16:05", "par_amina", "ptn_dawa_mfano", 100),
  visit(222, "09:30", "stf_grace", "chd_neema", "vita12"),
  visit(190, "10:40", "stf_faith", "chd_baraka", "vita42"),
  visit(189, "08:50", "stf_lucy", "chd_naserian", "m18"),
  visit(189, "08:55", "stf_lucy", "chd_naserian", "vita18"),
  visit(185, "11:30", "stf_peter", "chd_nekesa", "vita12"),
  visit(172, "08:30", "stf_lucy", "chd_zawadi", "delivery"),
  visit(171, "10:15", "stf_grace", "chd_zawadi", "birth"),
  consult(155, "14:00", "stf_esther", "par_paul"),
  prenatal(150, "09:10", "stf_grace", "par_janet"),
  prenatal(134, "09:25", "stf_peter", "par_janet"),
  consult(130, "15:30", "stf_daniel", "par_dennis"),
  visit(129, "09:40", "stf_faith", "chd_zawadi", "w6"),
  visit(129, "12:10", "stf_grace", "chd_kibet", "w10"),
  visit(118, "10:20", "stf_lucy", "chd_ian", "birth"),
  visit(112, "11:45", "stf_grace", "chd_omar", "vita6"),
  visit(101, "09:15", "stf_lucy", "chd_zawadi", "w10"),
  visit(100, "10:30", "stf_peter", "chd_kibet", "w14"),
  prenatal(100, "13:20", "stf_grace", "par_halima"),
  visit(99, "09:50", "stf_peter", "chd_salim", "birth"),
  consult(90, "14:15", "stf_daniel", "par_caroline"),
  visit(79, "10:10", "stf_peter", "chd_ifrah", "birth"),
  visit(77, "09:35", "stf_grace", "chd_ian", "w6"),
  consult(75, "11:00", "stf_esther", "par_hassan"),
  visit(72, "10:25", "stf_grace", "chd_zawadi", "w14"),
  prenatal(72, "12:40", "stf_lucy", "par_halima"),
  visit(64, "09:55", "stf_lucy", "chd_caleb", "w6"),
  consult(60, "15:10", "stf_daniel", "par_fatuma"),
  prenatal(60, "10:45", "stf_lucy", "par_beatrice"),
  visit(57, "11:20", "stf_lucy", "chd_salim", "w6"),
  visit(51, "07:50", "stf_lucy", "chd_brian", "delivery"),
  visit(51, "09:05", "stf_grace", "chd_joy", "birth"),
  visit(50, "10:35", "stf_grace", "chd_brian", "birth"),
  visit(49, "09:45", "stf_peter", "chd_ian", "w10"),
  visit(47, "08:15", "stf_grace", "chd_akoth", "delivery"),
  visit(46, "10:50", "stf_lucy", "chd_akoth", "birth"),
  consult(45, "14:30", "stf_daniel", "par_james"),
  prenatal(44, "12:15", "stf_peter", "par_halima"),
  consult(40, "10:00", "stf_esther", "par_lilian"),
  visit(37, "09:30", "stf_grace", "chd_ifrah", "w6"),
  visit(36, "11:10", "stf_peter", "chd_caleb", "w10"),
  consult(33, "15:45", "stf_daniel", "par_ruth"),
  prenatal(32, "10:20", "stf_grace", "par_beatrice"),
  visit(30, "06:40", "stf_peter", "chd_rehema", "delivery"),
  redemption(30, "17:20", "par_james", "ptn_mfano_airtime", 100),
  visit(29, "09:25", "stf_grace", "chd_rehema", "birth"),
  visit(29, "10:55", "stf_grace", "chd_salim", "w10"),
  redemption(28, "15:50", "par_amina", "ptn_mfano_supermarket", 120),
  consult(26, "11:30", "stf_esther", "par_janet"),
  visit(21, "09:15", "stf_lucy", "chd_ian", "w14"),

  // A visit that was already paid is claimed again, and refused.
  visit(20, "15:35", "stf_peter", "chd_zawadi", "w14"),
  visit(20, "10:05", "stf_peter", "chd_omar", "m9"),
  decision(19, "09:10", "refused", "This visit was already paid. Each visit counts once."),

  consult(18, "14:20", "stf_esther", "par_lilian"),
  visit(13, "10:30", "stf_lucy", "chd_kibet", "vita6"),
  consult(12, "09:00", "stf_esther", "par_beatrice"),
  consult(10, "14:30", "stf_daniel", "par_amina"),

  // One person confirms six visits in a day. The last one is held, and released.
  visit(9, "08:20", "stf_faith", "chd_brian", "w6"),
  visit(9, "09:05", "stf_faith", "chd_ifrah", "w10"),
  visit(9, "10:15", "stf_faith", "chd_caleb", "w14"),
  visit(9, "11:40", "stf_faith", "chd_mwende", "birth"),
  visit(9, "13:55", "stf_faith", "chd_joy", "w6"),
  visit(9, "16:20", "stf_faith", "chd_wambui", "delivery"),
  decision(8, "10:40", "released", "Checked with the clinic: Faith worked alone that day."),

  visit(8, "11:25", "stf_grace", "chd_wambui", "birth"),
  visit(7, "09:20", "stf_lucy", "chd_nekesa", "m18"),
  visit(7, "09:25", "stf_lucy", "chd_nekesa", "vita18"),
  visit(6, "10:45", "stf_peter", "chd_naserian", "vita24"),
  visit(5, "09:35", "stf_grace", "chd_akoth", "w6"),
  consult(5, "15:00", "stf_daniel", "par_janet"),
  prenatal(4, "11:05", "stf_peter", "par_beatrice"),
  visit(3, "10:10", "stf_grace", "chd_mutheu", "hpv"),
  consult(3, "13:30", "stf_esther", "par_mary"),
  visit(2, "07:30", "stf_peter", "chd_chela", "delivery"),
  visit(2, "09:50", "stf_lucy", "chd_salim", "w14"),
  visit(1, "09:15", "stf_grace", "chd_chela", "birth"),

  // Two repeats from yesterday that the supervisor has not decided yet.
  visit(1, "14:10", "stf_lucy", "chd_neema", "vita12"),
  prenatal(1, "15:25", "stf_grace", "par_beatrice"),
];

/** The families as they are today, with every event played in order. */
export function createSampleData(now: Date = new Date()): DemoData {
  const today = toDay(now);
  const parents: Parent[] = families.map((f, i) => ({
    id: f.id,
    name: f.name,
    phone: `+254199000${101 + i}`,
    token: patientToken(i + 1),
    // Amina opened her notices two weeks ago, so a few are new.
    noticesSeenAt:
      f.id === "par_amina" ? toDate(addDays(today, -14)).toISOString() : undefined,
  }));
  const children: Child[] = families.flatMap((f) =>
    f.children.map(({ ageInDays, ...child }) => {
      const dob = addDays(today, -ageInDays);
      const joined = addDays(today, -f.joined);
      return {
        ...child,
        parentId: f.id,
        dob,
        booklet: VISITS.filter((v) => dueDate(dob, v) < joined).map((v) => v.id),
      };
    }),
  );

  const start: DemoData = { startedOn: today, parents, children, claims: [], redemptions: [] };
  const time = (e: SampleEvent) => {
    const at = toDate(addDays(today, -e.daysAgo));
    const [hours, minutes] = e.time.split(":").map(Number);
    at.setHours(hours, minutes);
    return at;
  };
  return sampleEvents
    .map((event) => ({ event, at: time(event) }))
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .reduce((data, { event, at }) => event.apply(data, at), start);
}
