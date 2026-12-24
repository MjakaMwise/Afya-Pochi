import { create } from "zustand";
import type { Child, Claim, DemoData, Gender, Parent, Redemption, StaffUser } from "@/shared/types";
import { staff } from "@/shared/mock/catalog";
import { createSampleData } from "@/shared/mock/seed";
import { addChild, addParent } from "@/shared/lib/family";
import {
  decideClaim,
  recordClaim,
  redeem,
  type ClaimInput,
  type Result,
} from "@/shared/lib/points";
import { DATA_KEY, loadData, loadSession, saveData, saveSession } from "./storage";

interface DataState {
  /** Families, claims and vouchers. Balances, milestones and lists are worked out from it. */
  data: DemoData;

  // session of this tab
  activeParentId: string;
  staffUser: StaffUser | null;

  // session actions
  setActiveParent: (id: string) => void;
  staffLogin: (staffId: string) => void;
  staffLogout: () => void;

  // patient actions
  createParent: (input: {
    name: string;
    phone: string;
  }) => Result<{ parent: Parent }>;
  addChild: (input: {
    parentId: string;
    name: string;
    dob: string;
    gender: Gender;
  }) => Result<{ child: Child }>;
  redeemPoints: (input: {
    parentId: string;
    partnerId: string;
    points: number;
  }) => Result<{ redemption: Redemption }>;
  markNoticesSeen: (parentId: string) => void;

  // staff actions; they run in the name of the person who is signed in
  issuePoints: (input: Omit<ClaimInput, "staffId">) => Result<{ claim: Claim }>;
  decide: (
    claimId: string,
    outcome: "released" | "refused",
    reason: string,
  ) => Result<{ claim: Claim }>;

  /** Throws away everything that was added and brings back the sample families. */
  startAgain: () => void;
}

const FIRST_PARENT = "par_amina";
const staffById = (id?: string | null) => staff.find((s) => s.id === id) ?? null;

export const useDataStore = create<DataState>((set, get) => {
  const session = loadSession();

  /** Works on the newest copy, because another tab may have changed it. */
  const change = <T extends { data: DemoData }>(
    step: (data: DemoData, now: Date) => Result<T>,
  ): Result<T> => {
    const result = step(loadData() ?? get().data, new Date());
    if (result.ok) {
      saveData(result.data);
      set({ data: result.data });
    }
    return result;
  };

  const signIn = (next: { activeParentId?: string; staffUser?: StaffUser | null }) => {
    set(next);
    const { activeParentId, staffUser } = get();
    saveSession({ activeParentId, staffId: staffUser?.id ?? null });
  };

  return {
    data: loadData() ?? createSampleData(),
    activeParentId: session.activeParentId ?? FIRST_PARENT,
    staffUser: staffById(session.staffId),

    setActiveParent: (id) => signIn({ activeParentId: id }),
    staffLogin: (staffId) => signIn({ staffUser: staffById(staffId) }),
    staffLogout: () => signIn({ staffUser: null }),

    createParent: (input) => {
      const result = change((data) => addParent(data, input));
      if (result.ok) signIn({ activeParentId: result.parent.id });
      return result;
    },
    addChild: (input) => change((data, now) => addChild(data, input, now)),
    redeemPoints: (input) => change((data, now) => redeem(data, input, now)),
    markNoticesSeen: (parentId) =>
      void change((data, now) => ({
        ok: true,
        data: {
          ...data,
          parents: data.parents.map((p) =>
            p.id === parentId ? { ...p, noticesSeenAt: now.toISOString() } : p,
          ),
        },
      })),

    issuePoints: (input) =>
      change((data, now) =>
        recordClaim(data, { ...input, staffId: get().staffUser?.id ?? "" }, now),
      ),
    decide: (claimId, outcome, reason) =>
      change((data, now) =>
        decideClaim(
          data,
          { claimId, outcome, reason, staffId: get().staffUser?.id ?? "" },
          now,
        ),
      ),

    startAgain: () => {
      saveData(null);
      set({ data: createSampleData() });
      signIn({ activeParentId: FIRST_PARENT, staffUser: null });
    },
  };
});

/** Shows what another tab has changed. */
window.addEventListener("storage", (event) => {
  // The key is empty when the whole storage was cleared.
  if (event.key === DATA_KEY || event.key === null)
    useDataStore.setState({ data: loadData() ?? createSampleData() });
});
