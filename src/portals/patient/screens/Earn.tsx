import { useState, type ReactNode } from "react";
import {
  Info,
  CheckCircle2,
  Circle,
  Clock,
  Clock3,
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
import {
  campaigns,
  MH_COOLDOWN_DAYS,
  PRENATAL_GAP_DAYS,
} from "@/shared/mock/catalog";
import { dueText, firstName, formatDate, plural } from "@/shared/lib/format";
import { claimName, mentalHealthWait } from "@/shared/lib/points";
import { SCHEDULE_SOURCE } from "@/shared/lib/schedule";
import type { Campaign, Milestone, MilestoneStatus } from "@/shared/types";

type Filter = "all" | "overdue" | "upcoming" | "complete";

/** The tab for the parent's own visits, next to the tabs of the children. */
const PARENT = "parent";

const statusMeta: Record<
  MilestoneStatus,
  {
    label: string;
    tone: "green" | "red" | "amber" | "slate";
    icon: typeof CheckCircle2;
  }
> = {
  complete: { label: "Complete", tone: "green", icon: CheckCircle2 },
  in_review: { label: "On hold", tone: "amber", icon: Clock3 },
  overdue: { label: "Overdue", tone: "red", icon: AlertCircle },
  upcoming: { label: "Upcoming", tone: "amber", icon: Clock },
  open: { label: "Not confirmed", tone: "slate", icon: Circle },
};

const steps = [
  {
    icon: Stethoscope,
    title: "Visit a clinic that takes part",
    body: "Go to the vaccine visit, check-up or consult when it is due.",
  },
  {
    icon: ShieldCheck,
    title: "Staff confirm your visit",
    body: "A clinic worker finds you by phone number and confirms the visit. Unusual claims go to a supervisor first.",
  },
  {
    icon: Coins,
    title: "Points land in the parent wallet",
    body: "Children never hold a wallet. Every reward goes to your account, 1 pt = KES 1.",
  },
  {
    icon: Sparkles,
    title: "Redeem when you're ready",
    body: "Use points at pharmacies, on telemedicine, SHA contributions or partner vouchers.",
  },
];

export default function Earn() {
  const { parent, children } = useActiveParent();
  const data = useDataStore((s) => s.data);
  const [tab, setTab] = useState<string>(children[0]?.id ?? PARENT);
  const [filter, setFilter] = useState<Filter>("all");
  const [infoOpen, setInfoOpen] = useState(false);

  const child = children.find((c) => c.id === tab);
  const rows = (child?.milestones ?? []).filter(
    (m) => filter === "all" || m.status === filter,
  );

  // Mental-health cooldown (per parent).
  const wait = mentalHealthWait(data, parent.id);
  const lastVisit = (campaign: Campaign) =>
    data.claims
      .filter(
        (c) =>
          c.parentId === parent.id &&
          c.campaignId === campaign.id &&
          c.status === "paid",
      )
      .pop();

  return (
    <>
      <div className="space-y-4 pt-2">
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">
              Earn points
            </h1>
            <p className="text-sm text-slate-500">
              Every visit on time grows your wallet.
            </p>
          </div>
          <button
            onClick={() => setInfoOpen(true)}
            className="flex shrink-0 items-center gap-1 rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700"
          >
            <Info size={15} /> How to earn
          </button>
        </header>

        {/* Child tabs, and one for the parent */}
        <div className="no-scrollbar -mx-1 overflow-x-auto px-1">
          <SegmentedControl
            options={[
              ...children.map((c) => ({ label: firstName(c.name), value: c.id })),
              { label: "My own visits", value: PARENT },
            ]}
            value={child ? tab : PARENT}
            onChange={setTab}
          />
        </div>

        {child ? (
          <>
            {/* Filter row */}
            <SegmentedControl
              size="sm"
              options={[
                { label: "All", value: "all" },
                { label: "Overdue", value: "overdue" },
                { label: "Upcoming", value: "upcoming" },
                { label: "Complete", value: "complete" },
              ]}
              value={filter}
              onChange={setFilter}
            />

            {/* Milestone cards */}
            <div className="space-y-2.5">
              {rows.map((m) => (
                <VisitCard
                  key={m.id}
                  campaign={campaigns.find((c) => c.id === m.campaignId)!}
                  title={claimName(m)}
                  badge={<StatusBadge status={m.status} />}
                  note={milestoneNote(m)}
                />
              ))}
              {rows.length === 0 && (
                <Card className="text-center text-sm text-slate-500">
                  No visits match this filter.
                </Card>
              )}
            </div>

            <p className="px-1 text-xs text-slate-500">
              Dates follow the{" "}
              <a
                href={SCHEDULE_SOURCE.url}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-brand-700 underline"
              >
                {SCHEDULE_SOURCE.title}
              </a>{" "}
              of the {SCHEDULE_SOURCE.publisher}. Some counties give more
              vaccines, so always follow your clinic. The points are samples.
            </p>
          </>
        ) : (
          <div className="space-y-2.5">
            {campaigns
              .filter((c) => c.subject === "parent")
              .map((campaign) => {
                const last = lastVisit(campaign);
                const locked = campaign.category === "mental_health" && wait;
                return (
                  <VisitCard
                    key={campaign.id}
                    campaign={campaign}
                    title={campaign.name}
                    dimmed={!!locked}
                    badge={
                      locked ? (
                        <Badge tone="slate">
                          <Lock size={12} /> Available in{" "}
                          {plural(wait.days, "day")}
                        </Badge>
                      ) : (
                        <Badge tone="green">
                          <CheckCircle2 size={12} /> Available
                        </Badge>
                      )
                    }
                    note={
                      last
                        ? `Last visit ${formatDate(last.date)}`
                        : `At least ${campaign.category === "mental_health" ? MH_COOLDOWN_DAYS : PRENATAL_GAP_DAYS} days apart`
                    }
                  />
                );
              })}
          </div>
        )}
      </div>

      <Drawer
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="How to earn points"
        side="bottom"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Only a clinic can confirm a visit. You cannot claim points yourself.
            Hivi ndivyo inavyofanya kazi:
          </p>
          <ol className="space-y-3">
            {steps.map((step) => (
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

function milestoneNote(m: Milestone): string {
  if (m.status === "complete")
    return m.recordedOn
      ? `Confirmed ${formatDate(m.recordedOn)}`
      : "In the paper booklet, no points";
  if (m.status === "in_review") return "A supervisor checks it";
  if (m.status === "open") return "Once per child";
  return `${dueText(m.dueDate)}, ${formatDate(m.dueDate)}`;
}

function StatusBadge({ status }: { status: MilestoneStatus }) {
  const { label, tone, icon: Icon } = statusMeta[status];
  return (
    <Badge tone={tone}>
      <Icon size={12} /> {label}
    </Badge>
  );
}

function VisitCard({
  campaign,
  title,
  badge,
  note,
  dimmed,
}: {
  campaign: Campaign;
  title: string;
  badge: ReactNode;
  note: string;
  dimmed?: boolean;
}) {
  return (
    <Card className={`transition ${dimmed ? "opacity-60" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2">
            <p className="font-semibold text-slate-800">{title}</p>
            {campaign.nameSw && (
              <span className="text-xs italic text-slate-500">
                {campaign.nameSw}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{campaign.description}</p>
        </div>
        <Badge tone="brand" className="shrink-0">
          +{campaign.points} pts
        </Badge>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        {badge}
        <span className="text-right text-xs text-slate-500">{note}</span>
      </div>
    </Card>
  );
}
