import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Ban, Clock3 } from "lucide-react";
import { Card, SegmentedControl } from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { firstName, formatDateTime, formatKES } from "@/shared/lib/format";
import type { TxnType } from "@/shared/types";

type Filter = "all" | TxnType;

const typeMeta: Record<
  TxnType,
  { icon: typeof Clock3; box: string; amount: string; note?: string }
> = {
  earn: {
    icon: ArrowDownLeft,
    box: "bg-brand-50 text-brand-700",
    amount: "text-brand-700",
  },
  redeem: {
    icon: ArrowUpRight,
    box: "bg-red-50 text-red-500",
    amount: "text-red-600",
  },
  pending: {
    icon: Clock3,
    box: "bg-amber-50 text-amber-600",
    amount: "text-amber-700",
    note: "On hold",
  },
  refused: {
    icon: Ban,
    box: "bg-slate-100 text-slate-500",
    amount: "text-slate-500 line-through",
    note: "Not paid",
  },
};

export default function History() {
  const { transactions } = useActiveParent();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = transactions.filter((t) => filter === "all" || t.type === filter);

  return (
    <div className="space-y-4 pt-2">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-800">History</h1>
        <p className="text-sm text-slate-500">
          Every point earned, redeemed or on hold.
        </p>
      </header>

      <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
        <SegmentedControl
          size="sm"
          options={[
            { label: "All", value: "all" },
            { label: "Earned", value: "earn" },
            { label: "Redeemed", value: "redeem" },
            { label: "On hold", value: "pending" },
            { label: "Refused", value: "refused" },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <div className="space-y-2.5">
        {rows.map((t) => {
          const meta = typeMeta[t.type];
          return (
            <Card key={t.id} className="py-3.5">
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${meta.box}`}
                >
                  <meta.icon size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-800">
                    {t.label}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.childName && `${firstName(t.childName)} · `}
                    {formatDateTime(t.date)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className={`text-sm font-bold ${meta.amount}`}>
                    {t.points > 0 ? "+" : ""}
                    {t.points} pts
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {t.balanceAfter === undefined
                      ? meta.note
                      : `Bal ${formatKES(t.balanceAfter)}`}
                  </p>
                </div>
              </div>
              {(t.type === "pending" || t.reason || t.code) && (
                <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 [overflow-wrap:anywhere]">
                  {t.type === "pending" &&
                    "A supervisor checks this claim first."}
                  {t.reason && `Supervisor: ${t.reason}`}
                  {t.code && (
                    <>
                      Demo voucher{" "}
                      <span className="font-mono font-semibold">{t.code}</span>
                    </>
                  )}
                </p>
              )}
            </Card>
          );
        })}
        {rows.length === 0 && (
          <Card className="text-center text-sm text-slate-500">
            {transactions.length === 0
              ? "Nothing here yet. Points appear when a clinic confirms a visit."
              : "Nothing matches this filter."}
          </Card>
        )}
      </div>
    </div>
  );
}
