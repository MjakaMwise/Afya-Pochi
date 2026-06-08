import { useNavigate } from "react-router-dom";
import { HeartPulse, ArrowRight, Stethoscope, ShieldCheck } from "lucide-react";
import { useDataStore } from "@/shared/store/dataStore";

export default function RoleSelector() {
  const navigate = useNavigate();
  const setRole = useDataStore((s) => s.setRole);

  const go = (role: "patient" | "staff") => {
    setRole(role);
    navigate(role === "patient" ? "/app" : "/staff/login");
  };

  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-gradient-to-b from-brand-50 to-canvas px-5 py-12">
      <div className="mb-10 flex flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white shadow-float">
          <HeartPulse size={32} />
        </div>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-800">
          Afya Pochi
        </h1>
        <p className="mt-1 max-w-xs text-sm text-slate-500">
          Karibu! Earn wellness points for keeping your family healthy. Choose
          how you&apos;re signing in.
        </p>
      </div>

      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        <button
          onClick={() => go("patient")}
          className="group flex flex-col items-start gap-4 rounded-3xl border border-slate-100 bg-white p-6 text-left shadow-card transition hover:-translate-y-1 hover:shadow-float"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <HeartPulse size={24} />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Parent / Patient
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Track milestones, earn points, redeem rewards for your family.
            </p>
          </div>
          <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
            Enter app
            <ArrowRight
              size={16}
              className="transition group-hover:translate-x-1"
            />
          </span>
        </button>

        <button
          onClick={() => go("staff")}
          className="group flex flex-col items-start gap-4 rounded-3xl border border-slate-100 bg-white p-6 text-left shadow-card transition hover:-translate-y-1 hover:shadow-float"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <Stethoscope size={24} />
          </span>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Clinic Staff</h2>
            <p className="mt-1 text-sm text-slate-500">
              Issue points, review audit trails and the facility dashboard.
            </p>
          </div>
          <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent">
            Staff sign in
            <ArrowRight
              size={16}
              className="transition group-hover:translate-x-1"
            />
          </span>
        </button>
      </div>

      <p className="mt-10 flex items-center gap-1.5 text-xs text-slate-400">
        <ShieldCheck size={14} /> Points pegged 1 pt = KES 1 · Demo data only
      </p>
    </div>
  );
}
