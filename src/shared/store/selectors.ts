import { useMemo } from "react";
import { today } from "@/shared/lib/dates";
import { heldPoints, oldPoints, walletBalance, walletHistory } from "@/shared/lib/points";
import { healthScore, milestonesFor } from "@/shared/lib/schedule";
import { useDataStore } from "./dataStore";

/** Resolve the active patient account and everything attached to it. */
export function useActiveParent() {
  const data = useDataStore((s) => s.data);
  const activeParentId = useDataStore((s) => s.activeParentId);
  const day = today();

  return useMemo(() => {
    const parent =
      data.parents.find((p) => p.id === activeParentId) ?? data.parents[0];
    const children = data.children
      .filter((c) => c.parentId === parent.id)
      .map((c) => {
        const milestones = milestonesFor(c, data.claims, day);
        return { ...c, milestones, healthScore: healthScore(milestones) };
      });
    const milestones = children
      .flatMap((c) => c.milestones)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    return {
      parent,
      children,
      milestones,
      transactions: walletHistory(data, parent.id),
      balance: walletBalance(data, parent.id),
      heldPoints: heldPoints(data, parent.id),
      oldPoints: oldPoints(data, parent.id, day),
      familyScore: healthScore(milestones),
    };
  }, [data, activeParentId, day]);
}

export type ChildView = ReturnType<typeof useActiveParent>["children"][number];
