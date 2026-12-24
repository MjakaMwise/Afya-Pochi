import { useState } from "react";
import { Download, Filter } from "lucide-react";
import { Badge, Button, Card, Select } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import { campaigns, facilities, staff } from "@/shared/mock/catalog";
import { toCsv } from "@/shared/lib/csv";
import { anomalyBand, formatDateTime, plural } from "@/shared/lib/format";
import { claimName, visibleClaims } from "@/shared/lib/points";
import type { Claim, ClaimStatus } from "@/shared/types";
import { claimMeta } from "../roles";

const nameOf = (list: { id: string; name: string }[], id: string) =>
  list.find((x) => x.id === id)?.name ?? "";

const statuses = Object.keys(claimMeta) as ClaimStatus[];

export default function AuditTrail() {
  const { claims, parents } = useDataStore((s) => s.data);
  const staffUser = useDataStore((s) => s.staffUser)!;
  const pushToast = useToastStore((s) => s.push);

  const [campaign, setCampaign] = useState("all");
  const [risk, setRisk] = useState("all");
  const [status, setStatus] = useState("all");

  const supervisor = staffUser.role === "supervisor";
  const mine = visibleClaims(claims, staffUser);
  const rows = mine.filter(
    (c) =>
      (campaign === "all" || c.campaignId === campaign) &&
      (risk === "all" || anomalyBand(c.anomalyScore).label === risk) &&
      (status === "all" || c.status === status),
  );
  const offered = campaigns.filter((c) => mine.some((m) => m.campaignId === c.id));
  const tokenOf = (c: Claim) =>
    parents.find((p) => p.id === c.parentId)?.token ?? "";

  const exportCsv = () => {
    const csv = toCsv([
      [
        "timestamp",
        "clinic",
        "staff",
        "patient_token",
        "visit",
        "points",
        "status",
        "anomaly_score",
        "reasons",
        "supervisor_note",
      ],
      ...rows.map((c) => [
        c.date,
        nameOf(facilities, c.facilityId),
        nameOf(staff, c.staffId),
        tokenOf(c),
        claimName(c),
        c.points,
        claimMeta[c.status].label,
        c.anomalyScore,
        c.reasons.join("; "),
        c.decision?.reason ?? "",
      ]),
    ]);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "afya-pochi-demo-audit.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`${plural(rows.length, "row")} exported to CSV`);
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Audit trail</h1>
          <p className="text-sm text-slate-500">
            Every claim of {supervisor ? "all clinics" : "your clinic"} with its
            anomaly score.
          </p>
        </div>
        <Button
          variant="secondary"
          icon={<Download size={16} />}
          onClick={exportCsv}
          disabled={rows.length === 0}
        >
          Export CSV
        </Button>
      </header>

      {/* Filters */}
      <Card className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
          <Filter size={14} /> Filter
        </span>
        <Select
          aria-label="Visit"
          value={campaign}
          onChange={(e) => setCampaign(e.target.value)}
          className="!w-auto"
        >
          <option value="all">All visits</option>
          {offered.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Risk level"
          value={risk}
          onChange={(e) => setRisk(e.target.value)}
          className="!w-auto"
        >
          <option value="all">All risk levels</option>
          <option value="Normal">Normal (0–29)</option>
          <option value="Elevated">Elevated (30–49)</option>
          <option value="High">High (50–69)</option>
          <option value="Critical">Critical (70+)</option>
        </Select>
        <Select
          aria-label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="!w-auto"
        >
          <option value="all">Paid or not</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {claimMeta[s].label}
            </option>
          ))}
        </Select>
        <span className="ml-auto text-xs text-slate-500">
          {plural(rows.length, "claim")}
        </span>
      </Card>

      {/* Table */}
      <Card padded={false} className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Staff</th>
                <th className="px-4 py-3 font-semibold">Patient token</th>
                <th className="px-4 py-3 font-semibold">Visit</th>
                <th className="px-4 py-3 text-right font-semibold">Points</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Anomaly</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => {
                const band = anomalyBand(c.anomalyScore);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDateTime(c.date)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {nameOf(staff, c.staffId)}
                      {supervisor && (
                        <span className="block text-xs font-normal text-slate-500">
                          {nameOf(facilities, c.facilityId)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {tokenOf(c)}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{claimName(c)}</td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-700">
                      {c.points}
                    </td>
                    <td className="px-4 py-3">
                      <Badge tone={claimMeta[c.status].tone}>
                        {claimMeta[c.status].label}
                      </Badge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${band.className}`}
                      >
                        {c.anomalyScore} · {band.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="p-6 text-center text-sm text-slate-500">
              No claims match these filters.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
