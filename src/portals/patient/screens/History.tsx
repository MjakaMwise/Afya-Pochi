import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Clock3 } from "lucide-react";
import { Card, SegmentedControl } from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { formatDateTime, formatKES } from "@/shared/lib/format";

type Filter = "all" | "earn" | "redeem" | "pending";

export default function History() {
  const { transactions } = useActiveParent();
  const [filter, setFilter] = useState<Filter>("all");

  const rows = transactions.filter((t) =>
    filter === "all" ? true : t.type === filter,
  );

  return (
    <div className="space-y-4 pt-2">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-800">History</h1>
        <p className="text-sm text-slate-500">
          Every point earned and redeemed.
        </p>
      </header>

      <SegmentedControl
        size="sm"
        options={[
          { label: "All", value: "all" },
          { label: "Earned", value: "earn" },
          { label: "Redeemed", value: "redeem" },
          { label: "Pending", value: "pending" },
        ]}
        value={filter}
        onChange={setFilter}
      />

      <div className="space-y-2.5">
        {rows.map((t) => {
          const earn = t.type === "earn";
          const pending = t.type === "pending";
          return (
            <Card key={t.id} className="flex items-center gap-3 py-3.5">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  pending
                    ? "bg-amber-50 text-amber-600"
                    : earn
                      ? "bg-brand-50 text-brand-700"
                      : "bg-red-50 text-red-500"
                }`}
              >
                {pending ? (
                  <Clock3 size={18} />
                ) : earn ? (
                  <ArrowDownLeft size={18} />
                ) : (
                  <ArrowUpRight size={18} />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {t.label}
                </p>
                <p className="text-xs text-slate-400">{formatDateTime(t.date)}</p>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-bold ${
                    pending
                      ? "text-amber-600"
                      : earn
                        ? "text-brand-700"
                        : "text-red-500"
                  }`}
                >
                  {t.points > 0 ? "+" : ""}
                  {t.points} pts
                </p>
                <p className="text-[11px] text-slate-400">
                  Bal {formatKES(t.balanceAfter)}
                </p>
              </div>
            </Card>
          );
        })}
        {rows.length === 0 && (
          <Card className="text-center text-sm text-slate-500">
            No transactions in this filter.
          </Card>
        )}
      </div>
    </div>
  );
}
