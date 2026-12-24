import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Gavel,
  HeartPulse,
  ShieldCheck,
  Stethoscope,
  UserPlus,
} from "lucide-react";
import { useDataStore } from "@/shared/store/dataStore";
import { useActiveParent } from "@/shared/store/selectors";

export default function RoleSelector() {
  const navigate = useNavigate();
  const { parent } = useActiveParent();
  const staffLogin = useDataStore((s) => s.staffLogin);

  const doors = [
    {
      title: "Parent",
      text: "See milestones, points and rewards of a sample family.",
      action: `Open as ${parent.name}`,
      icon: HeartPulse,
      tone: "bg-brand-50 text-brand-700",
      open: () => navigate("/app"),
    },
    {
      title: "New parent",
      text: "Sign up with an invented name and start with an empty wallet.",
      action: "Sign up",
      icon: UserPlus,
      tone: "bg-amber-50 text-amber-700",
      open: () => navigate("/app/onboarding"),
    },
    {
      title: "Clinic staff",
      text: "Confirm visits, issue points and follow your clinic's figures.",
      action: "Staff sign in",
      icon: Stethoscope,
      tone: "bg-accent/10 text-accent",
      open: () => navigate("/staff/login"),
    },
    {
      title: "Supervisor",
      text: "Decide about claims that look unusual and are on hold.",
      action: "Open the claims",
      icon: Gavel,
      tone: "bg-sky-50 text-sky-700",
      open: () => {
        staffLogin("stf_mercy");
        navigate("/staff/disputes");
      },
    },
  ];

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-brand-50 to-canvas px-5 py-10">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-float">
          <HeartPulse size={32} />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-800">
          Afya Pochi
        </h1>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Karibu! This demo shows how families could earn points for the
          preventive care of their children. Choose who you want to be.
        </p>
      </div>

      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        {doors.map((d) => (
          <button
            key={d.title}
            onClick={d.open}
            className="group flex flex-col items-start gap-3 rounded-3xl border border-slate-100 bg-white p-5 text-left shadow-card transition hover:-translate-y-1 hover:shadow-float sm:gap-4 sm:p-6"
          >
            <span
              className={`flex h-12 w-12 items-center justify-center rounded-2xl ${d.tone}`}
            >
              <d.icon size={24} />
            </span>
            <div>
              <h2 className="text-lg font-bold text-slate-800">{d.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{d.text}</p>
            </div>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
              {d.action}
              <ArrowRight
                size={16}
                className="transition group-hover:translate-x-1"
              />
            </span>
          </button>
        ))}
      </div>

      <p className="mt-8 flex items-center gap-1.5 text-center text-xs text-slate-500">
        <ShieldCheck size={14} className="shrink-0" /> 1 point = KES 1 · What you
        enter stays in this browser
      </p>
    </div>
  );
}
