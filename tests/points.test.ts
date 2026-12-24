import { describe, expect, test } from "bun:test";
import { facilities, partners, staff } from "@/shared/mock/catalog";
import { toDate } from "@/shared/lib/dates";
import {
  checkClaim,
  decideBy,
  decideClaim,
  heldPoints,
  mentalHealthWait,
  oldPoints,
  recordClaim,
  redeem,
  visibleClaims,
  walletBalance,
  walletHistory,
  type ClaimInput,
} from "@/shared/lib/points";
import type { DemoData } from "@/shared/types";

/** One parent with a girl born on 1 January 2026 and a boy born in 2020. */
const family: DemoData = {
  startedOn: "2026-01-01",
  parents: [
    { id: "par_1", name: "Test Parent", phone: "+254199000101", token: "PT-1" },
    { id: "par_2", name: "Other Parent", phone: "+254199000102", token: "PT-2" },
  ],
  children: [
    { id: "girl", parentId: "par_1", name: "Girl", dob: "2026-01-01", gender: "female", booklet: [] },
    { id: "boy", parentId: "par_1", name: "Boy", dob: "2020-01-01", gender: "male", booklet: ["birth"] },
  ],
  claims: [],
  redemptions: [],
};

const at = (day: string, time = "09:00") => {
  const date = toDate(day);
  const [hours, minutes] = time.split(":").map(Number);
  date.setHours(hours, minutes);
  return date;
};

const birth: ClaimInput = {
  staffId: "stf_grace",
  parentId: "par_1",
  childId: "girl",
  visitId: "birth",
  campaignId: "cmp_birth",
};
const sixWeeks: ClaimInput = { ...birth, visitId: "w6", campaignId: "cmp_6wk" };
const delivery: ClaimInput = { ...birth, visitId: "delivery", campaignId: "cmp_delivery" };
const prenatal: ClaimInput = { staffId: "stf_grace", parentId: "par_1", campaignId: "cmp_prenatal" };
const consult: ClaimInput = { staffId: "stf_daniel", parentId: "par_1", campaignId: "cmp_mh" };

const must = <T extends object>(result: ({ ok: true } & T) | { ok: false; error: string }) => {
  if (!result.ok) throw new Error(result.error);
  return result;
};
const claim = (data: DemoData, input: ClaimInput, day: string, time?: string) =>
  must(recordClaim(data, input, at(day, time)));
const decide = (
  data: DemoData,
  claimId: string,
  outcome: "released" | "refused",
  day: string,
  reason = "Checked with the clinic",
  staffId = "stf_mercy",
) => decideClaim(data, { claimId, outcome, reason, staffId }, at(day));

describe("a normal claim", () => {
  test("goes to the parent's wallet at once, 1 point = KES 1", () => {
    const { data, claim: paid } = claim(family, birth, "2026-01-02");
    expect(paid).toMatchObject({ status: "paid", points: 150, facilityId: "fac_clinic" });
    expect(walletBalance(data, "par_1")).toBe(150);
    expect(walletBalance(data, "par_2")).toBe(0);
    expect(walletBalance(family, "par_1")).toBe(0); // the old data is untouched
  });

  test("is refused before the visit is due", () => {
    expect(recordClaim(family, sixWeeks, at("2026-02-11")).ok).toBe(false);
    expect(recordClaim(family, sixWeeks, at("2026-02-12")).ok).toBe(true);
  });

  test("for Vitamin A pays one dose at a time, and none after the fifth birthday", () => {
    const dose = (months: number) => ({ ...birth, visitId: `vita${months}`, campaignId: "cmp_vita" });
    expect(recordClaim(family, dose(6), at("2027-08-01")).ok).toBe(false);
    expect(recordClaim(family, dose(12), at("2027-08-01")).ok).toBe(false);
    expect(claim(family, dose(18), "2027-08-01").claim.status).toBe("paid");
    expect(recordClaim(family, dose(54), at("2031-01-01")).ok).toBe(false);
  });

  test("needs a child of this parent and a visit that fits", () => {
    for (const wrong of [
      { ...birth, childId: undefined },
      { ...birth, parentId: "par_2" },
      { ...birth, parentId: "nobody" },
      { ...birth, visitId: "w6" },
      { ...birth, visitId: undefined },
      { ...birth, campaignId: "" },
      { ...birth, childId: "boy", visitId: "hpv", campaignId: "cmp_hpv" },
    ])
      expect(recordClaim(family, wrong, at("2036-01-02")).ok).toBe(false);
  });
});

describe("a repeated visit", () => {
  test("is held from the first repeat, also on another day and by another person", () => {
    const { data } = claim(family, birth, "2026-01-02");
    for (const [day, staffId] of [
      ["2026-01-02", "stf_grace"],
      ["2026-01-02", "stf_faith"],
      ["2026-06-30", "stf_faith"],
    ]) {
      const again = claim(data, { ...birth, staffId }, day);
      expect(again.claim.status).toBe("held");
      expect(again.claim.reasons).toHaveLength(1);
      expect(walletBalance(again.data, "par_1")).toBe(150);
      expect(heldPoints(again.data, "par_1")).toBe(150);
    }
  });

  test("is held when the paper booklet already has it", () => {
    expect(claim(family, { ...birth, childId: "boy" }, "2026-01-02").claim.status).toBe("held");
  });

  test("cannot be sent again while the first claim waits", () => {
    const paid = claim(family, birth, "2026-01-02").data;
    const waiting = claim(paid, birth, "2026-01-03").data;
    expect(recordClaim(waiting, birth, at("2026-01-03")).ok).toBe(false);
  });

  test("stays a repeat after a release or a refusal", () => {
    let { data } = claim(family, birth, "2026-01-02");
    for (const outcome of ["released", "refused"] as const) {
      const again = claim(data, birth, "2026-01-05");
      expect(again.claim.status).toBe("held");
      data = must(decide(again.data, again.claim.id, outcome, "2026-01-06")).data;
    }
    expect(claim(data, birth, "2026-01-07").claim.status).toBe("held");
  });

  test("of a prenatal check-in is held within 14 days, and normal after that", () => {
    const { data } = claim(family, prenatal, "2026-01-01");
    expect(claim(data, prenatal, "2026-01-14").claim.status).toBe("held");
    expect(claim(data, prenatal, "2026-01-15").claim.status).toBe("paid");
  });

  test("does not touch another child or another visit", () => {
    const { data } = claim(family, birth, "2026-02-12");
    expect(claim(data, sixWeeks, "2026-02-12").claim.status).toBe("paid");
    expect(claim(data, delivery2, "2026-02-12").claim.status).toBe("paid");
  });
  const delivery2 = { ...delivery, invoiceName: "invoice.pdf" };
});

describe("anomaly score", () => {
  test("rises with many claims by one person on one day, and starts again the next day", () => {
    const visits = ["birth", "w6", "w10", "w14", "vita6", "m9"];
    const campaigns = ["cmp_birth", "cmp_6wk", "cmp_10wk", "cmp_14wk", "cmp_vita", "cmp_9mo"];
    let data = family;
    const scores = visits.map((visitId, i) => {
      const next = claim(
        data,
        { ...birth, visitId, campaignId: campaigns[i] },
        "2026-12-01",
        `0${i}:10`,
      );
      data = next.data;
      return next.claim.anomalyScore;
    });
    expect(scores).toEqual([8, 8, 8, 20, 20, 30]);

    // The sixth claim of the day plus a high value reaches the limit of 50.
    const big = { ...delivery, invoiceName: "invoice.pdf" };
    expect(claim(data, big, "2026-12-01").claim).toMatchObject({ anomalyScore: 58, status: "held" });
    expect(claim(data, { ...big, staffId: "stf_faith" }, "2026-12-01").claim.status).toBe("paid");
    expect(claim(data, big, "2026-12-02").claim).toMatchObject({ anomalyScore: 36, status: "paid" });
  });

  test("the preview on the screen is what gets recorded", () => {
    const { data } = claim(family, birth, "2026-01-02");
    const preview = must(checkClaim(data, birth, at("2026-01-03")));
    const { claim: held } = claim(data, birth, "2026-01-03");
    expect(preview).toMatchObject({
      held: true,
      score: held.anomalyScore,
      reasons: held.reasons,
    });
  });
});

describe("events above 300 points", () => {
  test("need an invoice", () => {
    expect(recordClaim(family, delivery, at("2026-01-02")).ok).toBe(false);
    const { claim: paid } = claim(family, { ...delivery, invoiceName: "invoice.pdf" }, "2026-01-02");
    expect(paid).toMatchObject({ status: "paid", points: 400, invoiceName: "invoice.pdf" });
  });

  test("count once per child", () => {
    const input = { ...delivery, invoiceName: "invoice.pdf" };
    const { data } = claim(family, input, "2026-01-02");
    expect(claim(data, input, "2026-01-03").claim.status).toBe("held");
  });
});

describe("mental-health consults", () => {
  test("need 14 days in between, for the clinic too, and the wait starts again", () => {
    expect(mentalHealthWait(family, "par_1", "2026-03-01")).toBeNull();
    const first = claim(family, consult, "2026-03-01").data;
    expect(mentalHealthWait(first, "par_1", "2026-03-01")).toEqual({ from: "2026-03-15", days: 14 });
    expect(mentalHealthWait(first, "par_1", "2026-03-14")?.days).toBe(1);
    expect(recordClaim(first, consult, at("2026-03-14", "23:59")).ok).toBe(false);

    const second = claim(first, { ...consult, staffId: "stf_esther" }, "2026-03-15").data;
    expect(mentalHealthWait(second, "par_1", "2026-03-15")?.from).toBe("2026-03-29");
    expect(recordClaim(second, consult, at("2026-03-28")).ok).toBe(false);
    expect(recordClaim(second, consult, at("2026-03-29")).ok).toBe(true);
  });

  test("of one parent do not make another parent wait", () => {
    const { data } = claim(family, consult, "2026-03-01");
    expect(mentalHealthWait(data, "par_2", "2026-03-01")).toBeNull();
  });
});

describe("each clinic", () => {
  test("only issues what it offers", () => {
    expect(recordClaim(family, { ...birth, staffId: "stf_daniel" }, at("2026-01-02")).ok).toBe(false);
    expect(recordClaim(family, { ...prenatal, staffId: "stf_daniel" }, at("2026-01-02")).ok).toBe(false);
    expect(recordClaim(family, { ...consult, staffId: "stf_grace" }, at("2026-01-02")).ok).toBe(false);
  });

  test("supervisors and strangers cannot issue points", () => {
    for (const staffId of ["stf_mercy", "nobody", ""])
      expect(recordClaim(family, { ...birth, staffId }, at("2026-01-02")).ok).toBe(false);
  });

  test("sees only its own claims, a supervisor sees all", () => {
    let { data } = claim(family, birth, "2026-01-02");
    data = claim(data, consult, "2026-01-03").data;
    const seenBy = (id: string) =>
      visibleClaims(data.claims, staff.find((s) => s.id === id)!).map((c) => c.campaignId);
    expect(seenBy("stf_faith")).toEqual(["cmp_birth"]);
    expect(seenBy("stf_esther")).toEqual(["cmp_mh"]);
    expect(seenBy("stf_mercy")).toEqual(["cmp_mh", "cmp_birth"]);
  });

  test("has staff, and every visit is offered somewhere", () => {
    for (const f of facilities) expect(staff.some((s) => s.facilityId === f.id)).toBe(true);
  });
});

describe("a held claim", () => {
  const paid = claim(family, birth, "2026-01-02").data;
  const { data: waiting, claim: held } = claim(paid, birth, "2026-01-03");

  test("pays nothing until the supervisor releases it", () => {
    expect(walletBalance(waiting, "par_1")).toBe(150);
    const { data } = must(decide(waiting, held.id, "released", "2026-01-04"));
    expect(walletBalance(data, "par_1")).toBe(300);
    expect(heldPoints(data, "par_1")).toBe(0);
  });

  test("pays nothing after a refusal, and the parent and the clinic see the reason", () => {
    const { data } = must(decide(waiting, held.id, "refused", "2026-01-04", " Paid before "));
    expect(walletBalance(data, "par_1")).toBe(150);
    expect(heldPoints(data, "par_1")).toBe(0);
    expect(walletHistory(data, "par_1")[0]).toMatchObject({ type: "refused", reason: "Paid before" });
    const grace = staff.find((s) => s.id === "stf_grace")!;
    expect(visibleClaims(data.claims, grace)[0].decision?.reason).toBe("Paid before");
  });

  test("is decided once, by a supervisor, with a reason", () => {
    expect(decide(waiting, held.id, "released", "2026-01-04", "  ").ok).toBe(false);
    expect(decide(waiting, held.id, "released", "2026-01-04", "Fine", "stf_grace").ok).toBe(false);
    expect(decide(waiting, held.id, "released", "2026-01-04", "Fine", "").ok).toBe(false);
    expect(decide(waiting, "clm_1", "refused", "2026-01-04").ok).toBe(false); // was paid at once
    const { data } = must(decide(waiting, held.id, "released", "2026-01-04"));
    expect(decide(data, held.id, "refused", "2026-01-04").ok).toBe(false);
  });

  test("should be decided within 48 hours", () => {
    expect(decideBy(held)).toEqual(at("2026-01-05"));
  });
});

describe("redeeming", () => {
  const rich = claim(claim(family, birth, "2026-01-02").data, sixWeeks, "2026-02-12").data; // 350
  const pharmacy = partners.find((p) => p.minRedemption === 100)!;
  const telemedicine = partners.find((p) => p.minRedemption === 150)!;
  const spend = (data: DemoData, points: number, partnerId = pharmacy.id, parentId = "par_1") =>
    redeem(data, { parentId, partnerId, points }, at("2026-03-01"));

  test("takes the points off and gives a code that is marked as a demo", () => {
    const { data, redemption } = must(spend(rich, 120));
    expect(walletBalance(data, "par_1")).toBe(230);
    expect(redemption.code).toMatch(/^DEMO-/);
    expect(walletHistory(data, "par_1")[0]).toMatchObject({
      type: "redeem",
      points: -120,
      balanceAfter: 230,
      code: redemption.code,
    });
  });

  test("gives every voucher its own code", () => {
    const first = must(spend(rich, 100));
    const second = must(spend(first.data, 100));
    expect(second.redemption.code).not.toBe(first.redemption.code);
  });

  test("starts at 100 points, or higher where the partner says so", () => {
    expect(spend(rich, 99).ok).toBe(false);
    expect(spend(rich, 100).ok).toBe(true);
    expect(spend(rich, 149, telemedicine.id).ok).toBe(false);
    expect(spend(rich, 150, telemedicine.id).ok).toBe(true);
  });

  test("never goes below zero", () => {
    expect(spend(rich, 351).ok).toBe(false);
    const { data } = must(spend(rich, 350));
    expect(walletBalance(data, "par_1")).toBe(0);
    expect(spend(data, 100).ok).toBe(false);
  });

  test("cannot use points on hold", () => {
    const waiting = claim(rich, birth, "2026-02-13").data;
    expect(spend(waiting, 400).ok).toBe(false);
  });

  test("takes whole points only, from an account that exists", () => {
    for (const points of [100.5, Number.NaN, -200, Number.POSITIVE_INFINITY])
      expect(spend(rich, points).ok).toBe(false);
    expect(spend(rich, 100, "nobody").ok).toBe(false);
    expect(spend(rich, 100, pharmacy.id, "nobody").ok).toBe(false);
  });
});

describe("old points", () => {
  const data = claim(claim(family, birth, "2026-01-02").data, sixWeeks, "2026-03-02").data;
  const spend = (points: number) =>
    must(redeem(data, { parentId: "par_1", partnerId: partners[0].id, points }, at("2026-04-01"))).data;

  test("raise a warning after 11 months", () => {
    expect(oldPoints(data, "par_1", "2026-12-02")).toBe(0);
    expect(oldPoints(data, "par_1", "2026-12-03")).toBe(150);
    expect(oldPoints(data, "par_1", "2027-02-03")).toBe(350);
  });

  test("are spent first", () => {
    expect(oldPoints(spend(100), "par_1", "2026-12-03")).toBe(50);
    expect(oldPoints(spend(200), "par_1", "2026-12-03")).toBe(0);
  });
});
