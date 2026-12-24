import { useMemo, useState } from "react";
import {
  Search,
  Wallet,
  AlertTriangle,
  Upload,
  CheckCircle2,
  UserRound,
} from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Field,
  Select,
} from "@/shared/components";
import { useDataStore, computeAnomaly } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import { INVOICE_THRESHOLD } from "@/shared/mock/seed";
import { formatKES, ageFromDob, anomalyBand } from "@/shared/lib/format";
import { phoneMatches } from "@/shared/lib/phone";
import type { Parent } from "@/shared/types";

export default function IssuePoints() {
  const parents = useDataStore((s) => s.parents);
  const children = useDataStore((s) => s.children);
  const campaigns = useDataStore((s) => s.campaigns);
  const milestones = useDataStore((s) => s.milestones);
  const staffUser = useDataStore((s) => s.staffUser)!;
  const issuePoints = useDataStore((s) => s.issuePoints);
  const staffTodayCount = useDataStore((s) => s.staffTodayCount);
  const pushToast = useToastStore((s) => s.push);

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Parent | null>(null);
  const [childId, setChildId] = useState("");
  const [campaignId, setCampaignId] = useState("");
  const [invoice, setInvoice] = useState<string | null>(null);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return parents.filter(
      (p) =>
        phoneMatches(p.phone, query) || p.name.toLowerCase().includes(q),
    );
  }, [parents, query]);

  const selectedChildren = selected
    ? children.filter((c) => c.parentId === selected.id)
    : [];
  const campaign = campaigns.find((c) => c.id === campaignId);
  const needsInvoice = (campaign?.points ?? 0) > INVOICE_THRESHOLD;

  // Live anomaly preview
  const duplicate = !!(
    childId &&
    campaignId &&
    milestones.some(
      (m) =>
        m.childId === childId &&
        m.campaignId === campaignId &&
        m.status === "complete",
    )
  );
  const preview =
    campaign && childId
      ? computeAnomaly({
          points: campaign.points,
          sameStaffTodayCount: staffTodayCount(staffUser.id),
          duplicateMilestone: duplicate,
        })
      : null;
  const willFlag = (preview?.score ?? 0) >= 50;

  const canSubmit =
    selected &&
    childId &&
    campaignId &&
    (!needsInvoice || invoice);

  const reset = () => {
    setChildId("");
    setCampaignId("");
    setInvoice(null);
  };

  const submit = () => {
    if (!selected || !campaign) return;
    const res = issuePoints({
      parentId: selected.id,
      childId,
      campaignId,
      staffId: staffUser.id,
    });
    pushToast(
      `${res.pointsIssued} pts issued to ${res.childName.split(" ")[0]}'s profile`,
      "success",
    );
    reset();
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-800">Issue points</h1>
        <p className="text-sm text-slate-500">
          Verify a completed milestone and credit the parent wallet.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: search + patient */}
        <div className="space-y-4">
          <Card className="space-y-3">
            <Field label="Find patient" hint="Search by phone number or parent name">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelected(null);
                  }}
                  placeholder="0712… or Amina"
                  className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-4 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
            </Field>

            {!selected &&
              matches.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelected(p);
                    reset();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:border-brand hover:bg-brand-50/40"
                >
                  <Avatar name={p.name} size={40} />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.phone}</p>
                  </div>
                  <UserRound size={16} className="text-slate-300" />
                </button>
              ))}
            {!selected && query && matches.length === 0 && (
              <p className="text-sm text-slate-400">No patient matches “{query}”.</p>
            )}
          </Card>

          {selected && (
            <Card className="animate-fade-in space-y-4">
              <div className="flex items-center gap-3">
                <Avatar name={selected.name} size={48} />
                <div className="flex-1">
                  <p className="font-bold text-slate-800">{selected.name}</p>
                  <p className="text-xs text-slate-500">{selected.phone}</p>
                </div>
                <Badge tone="green">{selected.kycStatus}</Badge>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3">
                <Wallet size={18} className="text-brand-700" />
                <div>
                  <p className="text-xs text-slate-500">Wallet balance</p>
                  <p className="text-lg font-extrabold text-brand-700">
                    {formatKES(selected.walletPoints)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase text-slate-400">
                  Children
                </p>
                <div className="space-y-2">
                  {selectedChildren.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2"
                    >
                      <Avatar name={c.name} size={28} />
                      <span className="text-sm font-medium text-slate-700">
                        {c.name}
                      </span>
                      <span className="ml-auto text-xs text-slate-400">
                        {ageFromDob(c.dob)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right: issue form */}
        <div>
          <Card className="space-y-4">
            <h2 className="text-sm font-bold text-slate-700">
              Milestone verification
            </h2>

            <Field label="Child">
              <Select
                value={childId}
                onChange={(e) => setChildId(e.target.value)}
                disabled={!selected}
              >
                <option value="">Select child…</option>
                {selectedChildren.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Campaign milestone">
              <Select
                value={campaignId}
                onChange={(e) => {
                  setCampaignId(e.target.value);
                  setInvoice(null);
                }}
                disabled={!childId}
              >
                <option value="">Select campaign…</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.points} pts)
                  </option>
                ))}
              </Select>
            </Field>

            {/* Auto point value */}
            {campaign && (
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-500">Points to issue</span>
                <span className="text-lg font-extrabold text-slate-800">
                  +{campaign.points} pts{" "}
                  <span className="text-xs font-medium text-slate-400">
                    = {formatKES(campaign.points)}
                  </span>
                </span>
              </div>
            )}

            {/* Invoice requirement for >300 pts */}
            {needsInvoice && (
              <Field
                label="Invoice upload (required)"
                hint={`Events above ${INVOICE_THRESHOLD} pts require a supporting invoice.`}
              >
                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500 hover:border-brand">
                  <Upload size={16} />
                  {invoice ?? "Upload invoice (PDF/JPG)"}
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) =>
                      setInvoice(e.target.files?.[0]?.name ?? "invoice.pdf")
                    }
                  />
                </label>
              </Field>
            )}

            {/* Anomaly preview */}
            {preview && (
              <div
                className={`rounded-xl px-4 py-3 ${
                  willFlag
                    ? "bg-orange-50 ring-1 ring-orange-200"
                    : "bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Anomaly score (preview)
                  </span>
                  <Badge
                    tone={willFlag ? "orange" : "green"}
                    className={anomalyBand(preview.score).className}
                  >
                    {preview.score} · {anomalyBand(preview.score).label}
                  </Badge>
                </div>
                {willFlag && (
                  <div className="mt-2 flex items-start gap-2 text-xs text-orange-700">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                    <span>
                      This submission would raise a fraud flag:{" "}
                      {preview.reasons.join(", ")}. It can still be submitted but
                      will enter the 48h review.
                    </span>
                  </div>
                )}
              </div>
            )}

            <Button
              block
              size="lg"
              icon={<CheckCircle2 size={18} />}
              disabled={!canSubmit}
              onClick={submit}
            >
              Issue points
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
