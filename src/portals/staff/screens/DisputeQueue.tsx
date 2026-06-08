import { useState } from "react";
import { ShieldAlert, ChevronRight, CheckCircle2, Circle } from "lucide-react";
import { Badge, Card, Drawer } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { formatDateTime } from "@/shared/lib/format";
import type { DisputeStatus, FlaggedTransaction } from "@/shared/types";

const statusMeta: Record<
  DisputeStatus,
  { label: string; tone: "amber" | "green" | "red" }
> = {
  under_review: { label: "Under Review", tone: "amber" },
  cleared: { label: "Cleared", tone: "green" },
  suspended: { label: "Suspended", tone: "red" },
};

const riskTone = (s: number) =>
  s >= 70 ? "red" : s >= 50 ? "orange" : s >= 30 ? "amber" : "green";

export default function DisputeQueue() {
  const disputes = useDataStore((s) => s.disputes);
  const staffUser = useDataStore((s) => s.staffUser)!;
  const [active, setActive] = useState<FlaggedTransaction | null>(null);

  const rows = disputes.filter((d) => d.facilityId === staffUser.facilityId);

  return (
    <>
      <div className="space-y-5">
        <header>
          <h1 className="text-2xl font-extrabold text-slate-800">
            Fraud queue
          </h1>
          <p className="text-sm text-slate-500">
            Flagged transactions assigned to your facility (read-only).
          </p>
        </header>

        <Card padded={false} className="divide-y divide-slate-100">
          {rows.map((d) => {
            const meta = statusMeta[d.status];
            return (
              <button
                key={d.id}
                onClick={() => setActive(d)}
                className="flex w-full items-center gap-4 p-4 text-left hover:bg-slate-50/60"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                  <ShieldAlert size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-800">
                    {d.flagType}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(d.date)} · {d.patientToken}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <Badge tone={riskTone(d.riskScore)}>
                    Risk {d.riskScore}
                  </Badge>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>
                <ChevronRight size={18} className="text-slate-300" />
              </button>
            );
          })}
          {rows.length === 0 && (
            <p className="p-6 text-center text-sm text-slate-400">
              No flagged transactions for this facility.
            </p>
          )}
        </Card>
      </div>

      <Drawer
        open={!!active}
        onClose={() => setActive(null)}
        title="Dispute detail"
      >
        {active && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-800">{active.flagType}</p>
                <Badge tone={statusMeta[active.status].tone}>
                  {statusMeta[active.status].label}
                </Badge>
              </div>
              <dl className="mt-3 space-y-1.5 text-sm">
                <Row label="Patient token" value={active.patientToken} />
                <Row label="Risk score" value={String(active.riskScore)} />
                <Row label="Flagged" value={formatDateTime(active.date)} />
              </dl>
            </div>

            <div>
              <p className="mb-3 text-sm font-bold text-slate-700">
                48-hour dispute lifecycle
              </p>
              <ol className="relative space-y-5 before:absolute before:left-[11px] before:top-1 before:h-[calc(100%-0.5rem)] before:w-0.5 before:bg-slate-100">
                {active.timeline.map((step, i) => (
                  <li key={i} className="relative flex gap-3">
                    <span className="z-10 mt-0.5">
                      {step.done ? (
                        <CheckCircle2 size={22} className="text-brand" />
                      ) : (
                        <Circle size={22} className="text-slate-300" />
                      )}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          step.done ? "text-slate-800" : "text-slate-400"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-xs text-slate-400">
                        {formatDateTime(step.at)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
              Staff can view dispute progress but cannot edit outcomes — rulings
              are made by the super-admin team.
            </p>
          </div>
        )}
      </Drawer>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-slate-400">{label}</dt>
      <dd className="font-medium text-slate-700">{value}</dd>
    </div>
  );
}
