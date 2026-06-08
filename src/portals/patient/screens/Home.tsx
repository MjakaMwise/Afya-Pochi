import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  Sparkles,
  Gift,
  Users,
  Receipt,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
} from "lucide-react";
import { Card, HealthRing, Badge } from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { useDataStore } from "@/shared/store/dataStore";
import { formatKES, daysUntil } from "@/shared/lib/format";

const quickActions = [
  { to: "/app/earn", label: "Earn Points", icon: Sparkles, tone: "bg-brand-50 text-brand-700" },
  { to: "/app/redeem", label: "Redeem", icon: Gift, tone: "bg-amber-50 text-amber-700" },
  { to: "/app/children", label: "My Children", icon: Users, tone: "bg-sky-50 text-sky-700" },
  { to: "/app/history", label: "History", icon: Receipt, tone: "bg-slate-100 text-slate-600" },
];

export default function Home() {
  const navigate = useNavigate();
  const { parent, children, milestones, pointsExpiringSoon } =
    useActiveParent();
  const campaigns = useDataStore((s) => s.campaigns);

  if (!parent) return null;

  // Family health score = average of children's scores.
  const familyScore = children.length
    ? Math.round(
        children.reduce((sum, c) => sum + c.healthScore, 0) / children.length,
      )
    : 0;

  const upcoming = milestones
    .filter((m) => m.status !== "complete")
    .slice(0, 3)
    .map((m) => ({
      m,
      campaign: campaigns.find((c) => c.id === m.campaignId)!,
      child: children.find((c) => c.id === m.childId)!,
    }));

  return (
    <div className="space-y-5">
      {/* Greeting header */}
      <header className="flex items-center justify-between pt-2">
        <div>
          <p className="text-sm text-slate-400">Habari,</p>
          <h1 className="text-2xl font-extrabold text-slate-800">
            {parent.name.split(" ")[0]} 👋
          </h1>
        </div>
        <button className="relative rounded-full border border-slate-100 bg-white p-2.5 shadow-card">
          <Bell size={20} className="text-slate-500" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>
      </header>

      {/* Wallet card */}
      <Card className="relative overflow-hidden bg-gradient-to-br from-brand to-accent text-white">
        <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative">
          <p className="text-sm font-medium text-white/80">Wellness Points</p>
          <div className="mt-1 flex items-end gap-2">
            <span className="text-4xl font-extrabold tracking-tight">
              {formatKES(parent.walletPoints)}
            </span>
          </div>
          <p className="mt-1 text-sm text-white/70">
            {parent.walletPoints.toLocaleString()} pts · 1 pt = KES 1
          </p>

          {pointsExpiringSoon && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-300/20 px-3 py-2 text-xs text-amber-50 ring-1 ring-amber-200/40">
              <AlertTriangle size={15} className="mt-0.5 shrink-0" />
              <span>
                Some points are over 11 months old and may expire soon — redeem
                them first.
              </span>
            </div>
          )}

          <button
            onClick={() => navigate("/app/redeem")}
            className="mt-4 inline-flex items-center gap-1 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur hover:bg-white/25"
          >
            Redeem points <ArrowRight size={15} />
          </button>
        </div>
      </Card>

      {/* Family health score */}
      <Card className="flex items-center gap-5">
        <HealthRing score={familyScore} size={104} />
        <div className="flex-1">
          <p className="text-sm font-semibold text-slate-700">
            Family health score
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Average across {children.length}{" "}
            {children.length === 1 ? "child" : "children"}. Keep milestones on
            track to raise it.
          </p>
          <Link
            to="/app/report"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700"
          >
            Generate health report <ArrowRight size={15} />
          </Link>
        </div>
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-4 gap-2">
        {quickActions.map((a) => (
          <Link
            key={a.to}
            to={a.to}
            className="flex flex-col items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 text-center shadow-card transition hover:-translate-y-0.5"
          >
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${a.tone}`}
            >
              <a.icon size={20} />
            </span>
            <span className="text-[11px] font-semibold leading-tight text-slate-600">
              {a.label}
            </span>
          </Link>
        ))}
      </div>

      {/* Upcoming milestones */}
      <section>
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-slate-700">
            Upcoming milestones
          </h2>
          <Link to="/app/earn" className="text-xs font-semibold text-brand-700">
            See all
          </Link>
        </div>
        <div className="space-y-2.5">
          {upcoming.map(({ m, campaign, child }) => {
            const due = daysUntil(m.dueDate);
            return (
              <Card key={m.id} className="flex items-center gap-3 py-3.5">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <CalendarClock size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {campaign.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {child.name.split(" ")[0]} ·{" "}
                    {m.status === "overdue" ? (
                      <span className="font-semibold text-red-500">Overdue</span>
                    ) : due <= 0 ? (
                      "Due today"
                    ) : (
                      `Due in ${due} day${due === 1 ? "" : "s"}`
                    )}
                  </p>
                </div>
                <Badge tone={m.status === "overdue" ? "red" : "brand"}>
                  +{campaign.points} pts
                </Badge>
              </Card>
            );
          })}
          {upcoming.length === 0 && (
            <Card className="text-center text-sm text-slate-500">
              All milestones are complete — great work! 🎉
            </Card>
          )}
        </div>
      </section>
    </div>
  );
}
