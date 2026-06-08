import { useDataStore } from "./dataStore";
import { monthsSince } from "@/shared/lib/format";

/** Resolve the active patient account and everything attached to it. */
export function useActiveParent() {
  const activeParentId = useDataStore((s) => s.activeParentId);
  const parents = useDataStore((s) => s.parents);
  const children = useDataStore((s) => s.children);
  const transactions = useDataStore((s) => s.transactions);
  const milestones = useDataStore((s) => s.milestones);

  const parent =
    parents.find((p) => p.id === activeParentId) ?? parents[0] ?? null;

  const myChildren = parent
    ? children.filter((c) => c.parentId === parent.id)
    : [];
  const myTransactions = parent
    ? transactions
        .filter((t) => t.parentId === parent.id)
        .slice()
        .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    : [];
  const myMilestones = parent
    ? milestones.filter((m) =>
        myChildren.some((c) => c.id === m.childId),
      )
    : [];

  const pointsExpiringSoon = parent
    ? monthsSince(parent.oldestPointsDate) >= 11
    : false;

  return {
    parent,
    children: myChildren,
    transactions: myTransactions,
    milestones: myMilestones,
    pointsExpiringSoon,
  };
}
