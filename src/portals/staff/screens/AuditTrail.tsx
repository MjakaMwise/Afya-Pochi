import { useMemo, useState } from "react";
import { Download, Filter } from "lucide-react";
import { Button, Card, Select } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import { anomalyBand, formatDateTime } from "@/shared/lib/format";

type AnomalyFilter = "all" | "normal" | "elevated" | "high" | "critical";

const bandOf = (s: number): AnomalyFilter =>
  s >= 70 ? "critical" : s >= 50 ? "high" : s >= 30 ? "elevated" : "normal";

export default function AuditTrail() {
  const auditEntries = useDataStore((s) => s.auditEntries);
  const campaigns = useDataStore((s) => s.campaigns);
  const pushToast = useToastStore((s) => s.push);

  const [campaign, setCampaign] = useState("all");
  const [anomaly, setAnomaly] = useState<AnomalyFilter>("all");

  const rows = useMemo(
    () =>
      auditEntries.filter(
        (e) =>
          (campaign === "all" || e.campaign === campaign) &&
          (anomaly === "all" || bandOf(e.anomalyScore) === anomaly),
      ),
    [auditEntries, campaign, anomaly],
  );

  const exportCsv = () => {
    const header = "timestamp,staff,patient_token,campaign,points,anomaly_score";
    const body = rows
      .map(
        (r) =>
          `${r.timestamp},${r.staffName},${r.patientToken},${r.campaign},${r.points},${r.anomalyScore}`,
      )
      .join("\n");
    const blob = new Blob([`${header}\n${body}`], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "afya-pochi-audit.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Exported ${rows.length} audit rows to CSV`, "success");
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Audit trail</h1>
          <p className="text-sm text-slate-500">
            Every point-issuance event with its anomaly score.
          </p>
        </div>
        <Button variant="secondary" icon={<Download size={16} />} onClick={exportCsv}>
          Export CSV
        </Button>
      </header>

      {/* Filters */}
      <Card className="flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
          <Filter size={14} /> Filter
        </span>
        <Select
          value={campaign}
          onChange={(e) => setCampaign(e.target.value)}
          className="w-auto"
        >
          <option value="all">All campaigns</option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
        <Select
          value={anomaly}
          onChange={(e) => setAnomaly(e.target.value as AnomalyFilter)}
          className="w-auto"
        >
          <option value="all">All risk levels</option>
          <option value="normal">Normal (0–30)</option>
          <option value="elevated">Elevated (30–50)</option>
          <option value="high">High (50–70)</option>
          <option value="critical">Critical (70+)</option>
        </Select>
        <span className="ml-auto text-xs text-slate-400">
          {rows.length} events
        </span>
      </Card>

      {/* Table */}
      <Card padded={false} className="overflow-hidden">
        <div className="no-scrollbar overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Staff</th>
                <th className="px-4 py-3 font-semibold">Patient token</th>
                <th className="px-4 py-3 font-semibold">Campaign</th>
                <th className="px-4 py-3 text-right font-semibold">Points</th>
                <th className="px-4 py-3 text-right font-semibold">Anomaly</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((e) => {
                const band = anomalyBand(e.anomalyScore);
                return (
                  <tr key={e.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                      {formatDateTime(e.timestamp)}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {e.staffName}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {e.patientToken}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{e.campaign}</td>
                    <td className="px-4 py-3 text-right font-semibold text-brand-700">
                      +{e.points}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${band.className}`}
                      >
                        {e.anomalyScore} · {band.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
