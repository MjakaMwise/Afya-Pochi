import { useState } from "react";
import {
  Info,
  CheckCircle2,
  Clock,
  AlertCircle,
  Lock,
  Sparkles,
  Stethoscope,
  ShieldCheck,
  Coins,
} from "lucide-react";
import {
  Badge,
  Card,
  Drawer,
  SegmentedControl,
} from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { useDataStore } from "@/shared/store/dataStore";
import { MH_COOLDOWN_DAYS } from "@/shared/mock/seed";
import { daysSince, formatDate } from "@/shared/lib/format";
import type { MilestoneStatus } from "@/shared/types";

type Filter = "all" | "complete" | "overdue";

const statusMeta: Record<
  MilestoneStatus,
  { label: string; tone: "green" | "red" | "amber"; icon: typeof CheckCircle2 }
> = {
  complete: { label: "Complete", tone: "green", icon: CheckCircle2 },
  overdue: { label: "Overdue", tone: "red", icon: AlertCircle },
  upcoming: { label: "Upcoming", tone: "amber", icon: Clock },
};

export default function Earn() {
  const { parent, children, milestones } = useActiveParent();
  const campaigns = useDataStore((s) => s.campaigns);
  const [childId, setChildId] = useState<string>(children[0]?.id ?? "");
  const [filter, setFilter] = useState<Filter>("all");
  const [infoOpen, setInfoOpen] = useState(false);

  if (!parent) return null;

  // Mental-health cooldown (per parent).
  const mhDaysAgo = parent.lastMentalHealthConsult
    ? daysSince(parent.lastMentalHealthConsult)
    : Infinity;
  const mhRemaining = Math.max(0, MH_COOLDOWN_DAYS - mhDaysAgo);
  const mhLocked = mhRemaining > 0;

  const rows = milestones
    .filter((m) => m.childId === childId)
    .filter((m) => (filter === "all" ? true : m.status === filter));

  return (
    <>
    <div className="space-y-4 pt-2">
      <header className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">Earn points</h1>
          <p className="text-sm text-slate-500">
            Complete clinic milestones to grow your wallet.
          </p>
        </div>
        <button
          onClick={() => setInfoOpen(true)}
          className="flex items-center gap-1 rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700"
        >
          <Info size={15} /> How to earn
        </button>
      </header>

      {/* Child tabs */}
      <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
        <SegmentedControl
          options={children.map((c) => ({
            label: c.name.split(" ")[0],
            value: c.id,
          }))}
          value={childId}
          onChange={setChildId}
        />
      </div>

      {/* Filter row */}
      <SegmentedControl
        size="sm"
        options={[
          { label: "All", value: "all" },
          { label: "Complete", value: "complete" },
          { label: "Overdue", value: "overdue" },
        ]}
        value={filter}
        onChange={setFilter}
      />

      {/* Milestone cards */}
      <div className="space-y-2.5">
        {rows.map((m) => {
          const campaign = campaigns.find((c) => c.id === m.campaignId)!;
          const meta = statusMeta[m.status];
          const isMh = campaign.category === "mental_health";
          const locked = isMh && m.status !== "complete" && mhLocked;
          const Icon = meta.icon;

          return (
            <Card
              key={m.id}
              className={`transition ${locked ? "opacity-60" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-800">
                      {campaign.name}
                    </p>
                    {campaign.nameSw && (
                      <span className="text-xs italic text-slate-400">
                        {campaign.nameSw}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {campaign.description}
                  </p>
                </div>
                <Badge tone="brand">+{campaign.points} pts</Badge>
              </div>

              <div className="mt-3 flex items-center justify-between">
                {locked ? (
                  <Badge tone="slate">
                    <Lock size={12} /> Available in {mhRemaining} day
                    {mhRemaining === 1 ? "" : "s"}
                  </Badge>
                ) : (
                  <Badge tone={meta.tone}>
                    <Icon size={12} /> {meta.label}
                  </Badge>
                )}
                <span className="text-xs text-slate-400">
                  Due {formatDate(m.dueDate)}
                </span>
              </div>
            </Card>
          );
        })}
        {rows.length === 0 && (
          <Card className="text-center text-sm text-slate-500">
            No milestones match this filter.
          </Card>
        )}
      </div>
    </div>

    <Drawer
      open={infoOpen}
      onClose={() => setInfoOpen(false)}
      title="How to earn points"
      side="bottom"
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-500">
          Points are verified at the clinic — they can never be self-claimed.
          Hapa ndio jinsi inavyofanya kazi:
        </p>
        <ol className="space-y-3">
          {[
            {
              icon: Stethoscope,
              title: "Visit a registered clinic",
              body: "Attend the scheduled milestone (vaccine, check-up or consult) at any Afya Pochi partner facility.",
            },
            {
              icon: ShieldCheck,
              title: "Staff verify your visit",
              body: "A clinic worker confirms the milestone against your child's profile and the campaign rules.",
            },
            {
              icon: Coins,
              title: "Points land in the parent wallet",
              body: "Children never hold a wallet — every reward routes to your account, pegged 1 pt = KES 1.",
            },
            {
              icon: Sparkles,
              title: "Redeem when you're ready",
              body: "Spend points at pharmacies, on telemedicine, SHA contributions or partner vouchers.",
            },
          ].map((step) => (
            <li key={step.title} className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <step.icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {step.title}
                </p>
                <p className="text-xs text-slate-500">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Drawer>
    </>
  );
}
