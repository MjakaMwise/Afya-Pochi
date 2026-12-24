import { useState } from "react";
import {
  Search,
  Wallet,
  AlertTriangle,
  Paperclip,
  CheckCircle2,
  UserRound,
} from "lucide-react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Field,
  FormError,
  Select,
} from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import {
  campaigns,
  facilities,
  INVOICE_THRESHOLD,
  REVIEW_HOURS,
} from "@/shared/mock/catalog";
import { today } from "@/shared/lib/dates";
import {
  ageFromDob,
  anomalyBand,
  firstName,
  formatDate,
  formatKES,
  formatPoints,
} from "@/shared/lib/format";
import { formatPhone, phoneMatches } from "@/shared/lib/phone";
import {
  checkClaim,
  claimName,
  heldPoints,
  walletBalance,
} from "@/shared/lib/points";
import { milestonesFor } from "@/shared/lib/schedule";

/** Chosen as "child" when the visit is the parent's own. */
const PARENT = "parent";
const SAMPLE_INVOICE = "sample-invoice.pdf";

export default function IssuePoints() {
  const data = useDataStore((s) => s.data);
  const staffUser = useDataStore((s) => s.staffUser)!;
  const issuePoints = useDataStore((s) => s.issuePoints);
  const pushToast = useToastStore((s) => s.push);

  const [query, setQuery] = useState("");
  const [parentId, setParentId] = useState("");
  const [patient, setPatient] = useState("");
  /** Campaign and visit in one value, such as "cmp_vita:vita12" */
  const [visit, setVisit] = useState("");
  const [invoice, setInvoice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // What this clinic offers
  const { categories } = facilities.find((f) => f.id === staffUser.facilityId)!;
  const offered = campaigns.filter((c) => categories.includes(c.category));
  const seesChildren = offered.some((c) => c.subject === "child");
  const seesParents = offered.some((c) => c.subject === "parent");

  const q = query.trim().toLowerCase();
  const matches = q
    ? data.parents.filter(
        (p) => phoneMatches(p.phone, query) || p.name.toLowerCase().includes(q),
      )
    : [];

  const parent = data.parents.find((p) => p.id === parentId);
  const children = seesChildren
    ? data.children.filter((c) => c.parentId === parentId)
    : [];
  const child = children.find((c) => c.id === patient);
  const milestones = child ? milestonesFor(child, data.claims, today()) : [];
  const visitGroups = [
    { label: "Due", status: ["overdue", "open"] },
    { label: "On hold", status: ["in_review"] },
    { label: "Not due yet", status: ["upcoming"] },
    { label: "Already recorded", status: ["complete"] },
  ].map((g) => ({
    label: g.label,
    visits: milestones.filter((m) =>
      // A visit is still "upcoming" on its own day, but the clinic can confirm it.
      (m.status === "upcoming" && m.dueDate <= today()
        ? ["overdue"]
        : [m.status]
      ).some((s) => g.status.includes(s)),
    ),
  }));

  const [campaignId, visitId] = visit.split(":");
  const input = {
    parentId,
    campaignId,
    childId: child?.id,
    visitId,
    invoiceName: invoice ? SAMPLE_INVOICE : undefined,
  };
  const check = visit
    ? checkClaim(data, { ...input, staffId: staffUser.id }, new Date())
    : null;
  const preview = check?.ok ? check : null;
  const points = preview?.campaign.points ?? 0;

  const choosePatient = (value: string) => {
    setPatient(value);
    setVisit("");
    setInvoice(false);
    setError(null);
  };
  const chooseParent = (id: string) => {
    setParentId(id);
    // The counselling centre only sees parents, so there is nothing to choose.
    choosePatient(id && !seesChildren ? PARENT : "");
  };

  const submit = () => {
    const result = issuePoints(input);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    const { claim } = result;
    pushToast(
      claim.status === "held"
        ? `${formatPoints(claim.points)} are on hold until a supervisor decides`
        : `${formatPoints(claim.points)} added to ${firstName(parent!.name)}'s wallet`,
      claim.status === "held" ? "info" : "success",
    );
    setVisit("");
    setInvoice(false);
    setError(null);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-800">Issue points</h1>
        <p className="text-sm text-slate-500">
          Confirm a visit and credit the parent wallet.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: search + patient */}
        <div className="space-y-4">
          <Card className="space-y-3">
            <Field label="Find parent" hint="Search by phone number or name">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    chooseParent("");
                  }}
                  placeholder="0199 000 101 or Amina"
                  autoComplete="off"
                  className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-4 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
            </Field>

            {!parent &&
              matches.map((p) => (
                <button
                  key={p.id}
                  onClick={() => chooseParent(p.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left hover:border-brand hover:bg-brand-50/40"
                >
                  <Avatar name={p.name} size={40} />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-500">
                      {formatPhone(p.phone)}
                    </p>
                  </div>
                  <UserRound size={16} className="text-slate-300" />
                </button>
              ))}
            {!parent && q && matches.length === 0 && (
              <p className="text-sm text-slate-500">
                No parent matches “{query}”.
              </p>
            )}
          </Card>

          {parent && (
            <Card className="animate-fade-in space-y-4">
              <div className="flex items-center gap-3">
                <Avatar name={parent.name} size={48} />
                <div className="flex-1">
                  <p className="font-bold text-slate-800">{parent.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatPhone(parent.phone)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3">
                <Wallet size={18} className="text-brand-700" />
                <div>
                  <p className="text-xs text-slate-500">Wallet balance</p>
                  <p className="text-lg font-extrabold text-brand-700">
                    {formatKES(walletBalance(data, parent.id))}
                  </p>
                </div>
                {heldPoints(data, parent.id) > 0 && (
                  <Badge tone="amber" className="ml-auto">
                    {formatPoints(heldPoints(data, parent.id))} on hold
                  </Badge>
                )}
              </div>

              {children.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase text-slate-500">
                    Children
                  </p>
                  <div className="space-y-2">
                    {children.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2"
                      >
                        <Avatar name={c.name} size={28} />
                        <span className="text-sm font-medium text-slate-700">
                          {c.name}
                        </span>
                        <span className="ml-auto text-xs text-slate-500">
                          {ageFromDob(c.dob)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* Right: issue form */}
        <div>
          <Card className="space-y-4">
            <h2 className="text-sm font-bold text-slate-700">
              Visit to confirm
            </h2>

            <Field label="Who was seen?">
              <Select
                value={patient}
                onChange={(e) => choosePatient(e.target.value)}
                disabled={!parent}
              >
                <option value="">Choose…</option>
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                {parent && seesParents && (
                  <option value={PARENT}>{parent.name} (parent)</option>
                )}
              </Select>
            </Field>

            <Field label="Visit">
              <Select
                value={visit}
                onChange={(e) => {
                  setVisit(e.target.value);
                  setInvoice(false);
                  setError(null);
                }}
                disabled={!patient}
              >
                <option value="">Choose…</option>
                {visitGroups
                  .filter((g) => g.visits.length > 0)
                  .map((g) => (
                    <optgroup key={g.label} label={g.label}>
                      {g.visits.map((m) => (
                        <option key={m.id} value={`${m.campaignId}:${m.visitId}`}>
                          {claimName(m)}
                          {g.label === "Not due yet" &&
                            ` (from ${formatDate(m.dueDate)})`}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                {patient === PARENT &&
                  offered
                    .filter((c) => c.subject === "parent")
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
              </Select>
            </Field>

            {/* Why this visit cannot be confirmed now */}
            {check && !check.ok && <FormError>{check.error}</FormError>}

            {/* Auto point value */}
            {preview && (
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm text-slate-500">Points to issue</span>
                <span className="text-lg font-extrabold text-slate-800">
                  +{points} pts{" "}
                  <span className="text-xs font-medium text-slate-500">
                    = {formatKES(points)}
                  </span>
                </span>
              </div>
            )}

            {/* Invoice requirement for >300 pts */}
            {preview?.needsInvoice && (
              <div>
                <p className="mb-1.5 text-sm font-semibold text-slate-700">
                  Invoice (required)
                </p>
                <button
                  onClick={() => setInvoice(!invoice)}
                  className={`flex w-full items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
                    invoice
                      ? "border-brand bg-brand-50 text-brand-700"
                      : "border-dashed border-slate-300 text-slate-600 hover:border-brand"
                  }`}
                >
                  <Paperclip size={16} />
                  {invoice
                    ? `${SAMPLE_INVOICE} attached (remove)`
                    : "Attach a sample invoice"}
                </button>
                <p className="mt-1 text-xs text-slate-500">
                  Events above {INVOICE_THRESHOLD} pts need an invoice. The demo
                  takes no real files.
                </p>
              </div>
            )}

            {/* Anomaly preview */}
            {preview && (
              <div
                className={`rounded-xl px-4 py-3 ${
                  preview.held
                    ? "bg-orange-50 ring-1 ring-orange-200"
                    : "bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">
                    Anomaly score
                  </span>
                  <Badge className={anomalyBand(preview.score).className}>
                    {preview.score} · {anomalyBand(preview.score).label}
                  </Badge>
                </div>
                {preview.reasons.length > 0 && (
                  <p className="mt-2 text-xs text-slate-600">
                    {preview.reasons.join(". ")}.
                  </p>
                )}
                {preview.held && (
                  <div className="mt-2 flex items-start gap-2 text-xs text-orange-700">
                    <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                    <span>
                      The points stay on hold. A supervisor decides within{" "}
                      {REVIEW_HOURS} hours.
                    </span>
                  </div>
                )}
              </div>
            )}

            <FormError>{error}</FormError>

            <Button
              block
              size="lg"
              icon={<CheckCircle2 size={18} />}
              disabled={!preview || (preview.needsInvoice && !invoice)}
              onClick={submit}
            >
              {preview?.held ? "Send for review" : "Issue points"}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
