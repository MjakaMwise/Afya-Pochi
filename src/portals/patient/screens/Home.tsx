import { useState } from "react";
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
  Clock3,
} from "lucide-react";
import { Card, Drawer, HealthRing, Badge } from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { useDataStore } from "@/shared/store/dataStore";
import { campaigns } from "@/shared/mock/catalog";
import {
  dueText,
  firstName,
  formatDate,
  formatDateTime,
  formatKES,
  formatPoints,
  plural,
} from "@/shared/lib/format";
import { isNew, noticesFor, type Notice } from "@/shared/lib/notices";
import { claimName } from "@/shared/lib/points";
import { dueVisits, openMilestones } from "@/shared/lib/schedule";

const quickActions = [
  { to: "/app/earn", label: "Earn Points", icon: Sparkles, tone: "bg-brand-50 text-brand-700" },
  { to: "/app/redeem", label: "Redeem", icon: Gift, tone: "bg-amber-50 text-amber-700" },
  { to: "/app/children", label: "My Children", icon: Users, tone: "bg-sky-50 text-sky-700" },
  { to: "/app/history", label: "History", icon: Receipt, tone: "bg-slate-100 text-slate-600" },
];

const noticeTone: Record<Notice["kind"], string> = {
  added: "bg-brand",
  held: "bg-amber-400",
  refused: "bg-red-500",
  due: "bg-sky-500",
  overdue: "bg-red-500",
};

export default function Home() {
  const navigate = useNavigate();
  const { parent, children, milestones, balance, heldPoints, oldPoints, familyScore } =
    useActiveParent();
  const data = useDataStore((s) => s.data);
  const markNoticesSeen = useDataStore((s) => s.markNoticesSeen);
  const [noticesOpen, setNoticesOpen] = useState(false);
  /** Keeps the marks on new notices while the list is open. */
  const [seenBefore, setSeenBefore] = useState<string>();

  const notices = noticesFor(data, parent.id, new Date());
  const unread = notices.filter((n) => isNew(n, parent.noticesSeenAt)).length;
  const next = openMilestones(milestones).slice(0, 3);
  const { done, due } = dueVisits(milestones);

  const openNotices = () => {
    setSeenBefore(parent.noticesSeenAt);
    setNoticesOpen(true);
    if (unread > 0) markNoticesSeen(parent.id);
  };

  return (
    <>
      <div className="space-y-5">
        {/* Greeting header */}
        <header className="flex items-center justify-between pt-2">
          <div>
            <p className="text-sm text-slate-500">Habari,</p>
            <h1 className="text-2xl font-extrabold text-slate-800">
              {firstName(parent.name)} 👋
            </h1>
          </div>
          <button
            onClick={openNotices}
            aria-label={`Notices, ${unread} new`}
            className="relative rounded-full border border-slate-100 bg-white p-2.5 shadow-card"
          >
            <Bell size={20} className="text-slate-500" />
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
                {unread}
              </span>
            )}
          </button>
        </header>

        {/* Wallet card */}
        <Card className="relative overflow-hidden bg-gradient-to-br from-brand to-accent text-white">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="relative">
            <p className="text-sm font-medium text-white/80">Wellness Points</p>
            <div className="mt-1 flex items-end gap-2">
              <span className="text-4xl font-extrabold tracking-tight">
                {formatKES(balance)}
              </span>
            </div>
            <p className="mt-1 text-sm text-white/80">
              {formatPoints(balance)} · 1 pt = KES 1
            </p>

            {heldPoints > 0 && (
              <Link
                to="/app/history"
                className="mt-4 flex items-start gap-2 rounded-xl bg-white/15 px-3 py-2 text-xs ring-1 ring-white/30"
              >
                <Clock3 size={15} className="mt-0.5 shrink-0" />
                <span>
                  {formatPoints(heldPoints)} more are on hold until a supervisor
                  has checked them.
                </span>
              </Link>
            )}

            {oldPoints > 0 && (
              <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-300/20 px-3 py-2 text-xs text-amber-50 ring-1 ring-amber-200/40">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                <span>
                  {formatPoints(oldPoints)} are over 11 months old and may expire
                  soon. They are used first when you redeem.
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
        {children.length > 0 && (
          <Card className="flex items-center gap-5">
            <HealthRing score={familyScore} size={104} />
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-700">
                Family health score
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {familyScore === null
                  ? "It starts when the first visit is due."
                  : `${done} of ${due} visits due so far are done, for ${plural(children.length, "child", "children")}.`}
              </p>
              <Link
                to="/app/report"
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700"
              >
                See the health report <ArrowRight size={15} />
              </Link>
            </div>
          </Card>
        )}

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

        {/* Next visits */}
        <section>
          <div className="mb-2 flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-700">Next visits</h2>
            <Link to="/app/earn" className="text-xs font-semibold text-brand-700">
              See all
            </Link>
          </div>
          <div className="space-y-2.5">
            {next.map((m) => {
              const campaign = campaigns.find((c) => c.id === m.campaignId)!;
              const child = children.find((c) => c.id === m.childId)!;
              return (
                <Card key={m.id} className="flex items-center gap-3 py-3.5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                    <CalendarClock size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {claimName(m)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {firstName(child.name)} ·{" "}
                      <span
                        className={
                          m.status === "overdue"
                            ? "font-semibold text-red-600"
                            : undefined
                        }
                      >
                        {dueText(m.dueDate)}
                      </span>
                    </p>
                  </div>
                  <Badge tone={m.status === "overdue" ? "red" : "brand"}>
                    +{campaign.points} pts
                  </Badge>
                </Card>
              );
            })}
            {next.length === 0 && (
              <Card className="text-center text-sm text-slate-500">
                {children.length === 0 ? (
                  <>
                    No child yet.{" "}
                    <Link
                      to="/app/children"
                      className="font-semibold text-brand-700"
                    >
                      Add a child
                    </Link>{" "}
                    to see the visits.
                  </>
                ) : (
                  "All visits are done — great work! 🎉"
                )}
              </Card>
            )}
          </div>
        </section>
      </div>

      <Drawer
        open={noticesOpen}
        onClose={() => setNoticesOpen(false)}
        title="Notices"
        side="bottom"
      >
        <ul className="space-y-4">
          {notices.map((n) => (
            <li key={n.id} className="flex gap-3">
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${noticeTone[n.kind]}`}
              />
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {n.title}
                  {isNew(n, seenBefore) && (
                    <Badge tone="red" className="ml-2 !py-0.5">
                      New
                    </Badge>
                  )}
                </p>
                <p className="text-sm text-slate-600 [overflow-wrap:anywhere]">{n.text}</p>
                <p className="text-xs text-slate-500">{n.kind === "due" || n.kind === "overdue"
                    ? formatDate(n.date)
                    : formatDateTime(n.date)}</p>
              </div>
            </li>
          ))}
        </ul>
        {notices.length === 0 && (
          <p className="text-center text-sm text-slate-500">
            Nothing happened in the last 30 days.
          </p>
        )}
      </Drawer>
    </>
  );
}
