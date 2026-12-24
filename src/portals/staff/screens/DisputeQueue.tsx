import { useState } from "react";
import { ShieldAlert, ChevronRight, CheckCircle2, Circle } from "lucide-react";
import { Badge, Button, Card, Drawer, FormError } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import { facilities, REVIEW_HOURS, staff } from "@/shared/mock/catalog";
import {
  anomalyBand,
  formatDateTime,
  formatKES,
  formatPoints,
} from "@/shared/lib/format";
import {
  claimName,
  decideBy,
  visibleClaims,
  wasFlagged,
} from "@/shared/lib/points";
import type { Claim } from "@/shared/types";
import { claimMeta } from "../roles";

const staffName = (id: string) => staff.find((s) => s.id === id)?.name ?? "";
const clinicName = (id: string) =>
  facilities.find((f) => f.id === id)?.name ?? "";

const statusOf = (claim: Claim) =>
  claim.decision?.outcome === "released"
    ? ({ label: "Released", tone: "green" } as const)
    : claimMeta[claim.status];

/** Claims with a high anomaly score. Clinics can look, only the supervisor decides. */
export default function DisputeQueue() {
  const { claims, parents } = useDataStore((s) => s.data);
  const staffUser = useDataStore((s) => s.staffUser)!;
  const [activeId, setActiveId] = useState<string | null>(null);

  const supervisor = staffUser.role === "supervisor";
  const flagged = visibleClaims(claims, staffUser).filter(wasFlagged);
  const waiting = flagged.filter((c) => c.status === "held");
  const decided = flagged.filter((c) => c.status !== "held");
  const active = flagged.find((c) => c.id === activeId);
  const tokenOf = (c: Claim) =>
    parents.find((p) => p.id === c.parentId)?.token ?? "";

  return (
    <>
      <div className="space-y-5">
        <header>
          <h1 className="text-2xl font-extrabold text-slate-800">
            {supervisor ? "Claims to decide" : "Fraud queue"}
          </h1>
          <p className="text-sm text-slate-500">
            {supervisor
              ? "Release the points or refuse them. The clinic and the parent see your reason."
              : "Unusual claims of your clinic. A supervisor decides about the points."}
          </p>
        </header>

        {[
          { title: "On hold", rows: waiting, empty: "No claim is waiting." },
          { title: "Decided", rows: decided, empty: "Nothing decided yet." },
        ].map((list) => (
          <section key={list.title} className="space-y-2">
            <h2 className="text-sm font-bold text-slate-700">
              {list.title} ({list.rows.length})
            </h2>
            <Card padded={false} className="divide-y divide-slate-100">
              {list.rows.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveId(c.id)}
                  className="flex w-full items-center gap-4 p-4 text-left hover:bg-slate-50/60"
                >
                  <span className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500 sm:flex">
                    <ShieldAlert size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-slate-800">
                      {claimName(c)} · {formatPoints(c.points)}
                    </span>
                    <span className="block text-xs text-slate-600">
                      {c.reasons.join(". ")}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {formatDateTime(c.date)} · {tokenOf(c)}
                      {supervisor && ` · ${clinicName(c.facilityId)}`}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    <Badge tone={anomalyBand(c.anomalyScore).tone}>
                      Risk {c.anomalyScore}
                    </Badge>
                    <Badge tone={statusOf(c).tone}>{statusOf(c).label}</Badge>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-slate-300" />
                </button>
              ))}
              {list.rows.length === 0 && (
                <p className="p-5 text-center text-sm text-slate-500">
                  {list.empty}
                </p>
              )}
            </Card>
          </section>
        ))}
      </div>

      <Drawer
        open={!!active}
        onClose={() => setActiveId(null)}
        title="Claim on review"
      >
        {active && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-bold text-slate-800">{claimName(active)}</p>
                <Badge tone={statusOf(active).tone}>
                  {statusOf(active).label}
                </Badge>
              </div>
              <dl className="mt-3 space-y-1.5 text-sm">
                <Row
                  label="Points"
                  value={`${active.points} (${formatKES(active.points)})`}
                />
                <Row label="Risk score" value={String(active.anomalyScore)} />
                <Row label="Why" value={active.reasons.join(". ")} />
                <Row label="Patient token" value={tokenOf(active)} />
                <Row label="Staff" value={staffName(active.staffId)} />
                <Row label="Clinic" value={clinicName(active.facilityId)} />
                {active.invoiceName && (
                  <Row label="Invoice" value={active.invoiceName} />
                )}
              </dl>
            </div>

            <div>
              <p className="mb-3 text-sm font-bold text-slate-700">
                {REVIEW_HOURS}-hour review
              </p>
              <ol className="relative space-y-5 before:absolute before:left-[11px] before:top-1 before:h-[calc(100%-0.5rem)] before:w-0.5 before:bg-slate-100">
                <TimelineStep
                  done
                  title="Claim sent, points put on hold"
                  text={formatDateTime(active.date)}
                />
                {active.decision ? (
                  <TimelineStep
                    done
                    title={`${active.decision.outcome === "released" ? "Released" : "Refused"} by ${staffName(active.decision.staffId)}`}
                    text={formatDateTime(active.decision.at)}
                    reason={active.decision.reason}
                  />
                ) : (
                  <TimelineStep
                    title={
                      decideBy(active).getTime() < Date.now()
                        ? "The decision is late"
                        : "Supervisor decides"
                    }
                    text={`Until ${formatDateTime(decideBy(active).toISOString())}`}
                  />
                )}
              </ol>
            </div>

            {active.status === "held" &&
              (supervisor ? (
                <DecisionForm
                  key={active.id}
                  claim={active}
                  onDone={() => setActiveId(null)}
                />
              ) : (
                <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  Your clinic can follow this claim. Only a supervisor can
                  release or refuse the points.
                </p>
              ))}
          </div>
        )}
      </Drawer>
    </>
  );
}

function DecisionForm({ claim, onDone }: { claim: Claim; onDone: () => void }) {
  const decide = useDataStore((s) => s.decide);
  const pushToast = useToastStore((s) => s.push);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const send = (outcome: "released" | "refused") => {
    const result = decide(claim.id, outcome, reason);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    pushToast(
      outcome === "released"
        ? `${formatPoints(claim.points)} released to the parent's wallet`
        : `${formatPoints(claim.points)} refused`,
    );
    onDone();
  };

  return (
    <div className="space-y-3">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-slate-700">
          Reason
        </span>
        <textarea
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setError(null);
          }}
          rows={3}
          maxLength={300}
          placeholder="e.g. The clinic picked the wrong dose"
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-800 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <span className="mt-1 block text-xs text-slate-500">
          The clinic and the parent will read this.
        </span>
      </label>
      <FormError>{error}</FormError>
      <div className="flex gap-3">
        <Button className="flex-1" onClick={() => send("released")}>
          Release points
        </Button>
        <Button
          className="flex-1"
          variant="danger"
          onClick={() => send("refused")}
        >
          Refuse
        </Button>
      </div>
    </div>
  );
}

function TimelineStep({
  done,
  title,
  text,
  reason,
}: {
  done?: boolean;
  title: string;
  text: string;
  reason?: string;
}) {
  return (
    <li className="relative flex gap-3">
      <span className="z-10 mt-0.5 bg-white">
        {done ? (
          <CheckCircle2 size={22} className="text-brand" />
        ) : (
          <Circle size={22} className="text-slate-300" />
        )}
      </span>
      <div>
        <p
          className={`text-sm font-semibold ${done ? "text-slate-800" : "text-slate-500"}`}
        >
          {title}
        </p>
        <p className="text-xs text-slate-500">{text}</p>
        {reason && <p className="mt-1 text-sm text-slate-600 [overflow-wrap:anywhere]">“{reason}”</p>}
      </div>
    </li>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-700">{value}</dd>
    </div>
  );
}
