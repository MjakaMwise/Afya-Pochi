import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Home as HomeIcon,
  Gift,
  Sparkles,
  Users,
  Receipt,
  ChevronLeft,
} from "lucide-react";
import { useDataStore } from "@/shared/store/dataStore";
import { useActiveParent } from "@/shared/store/selectors";

const tabs = [
  { to: "/app", label: "Home", icon: HomeIcon, end: true },
  { to: "/app/earn", label: "Earn", icon: Sparkles },
  { to: "/app/redeem", label: "Redeem", icon: Gift },
  { to: "/app/children", label: "Children", icon: Users },
  { to: "/app/history", label: "History", icon: Receipt },
];

export default function PatientLayout() {
  const navigate = useNavigate();
  const { parent } = useActiveParent();
  const parents = useDataStore((s) => s.data.parents);
  const setActiveParent = useDataStore((s) => s.setActiveParent);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col bg-canvas shadow-xl sm:my-4 sm:overflow-clip sm:rounded-3xl">
      <div className="flex items-center justify-between gap-3 px-4 pt-3 text-xs font-semibold text-slate-500">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1 py-1 hover:text-slate-700"
        >
          <ChevronLeft size={14} /> Switch role
        </button>
        <label className="flex min-w-0 items-center gap-1">
          Family
          <select
            value={parent.id}
            onChange={(e) => {
              setActiveParent(e.target.value);
              navigate("/app");
            }}
            className="min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-700 outline-none focus:border-brand"
          >
            {parents.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* The key starts every screen afresh for another family. */}
      <main key={parent.id} className="flex-1 px-4 pb-8 pt-2">
        <Outlet />
      </main>

      <nav className="sticky bottom-0 z-30 border-t border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-md items-center justify-around px-2 py-2">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                  isActive ? "text-brand-700" : "text-slate-500"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <t.icon
                    size={22}
                    strokeWidth={isActive ? 2.4 : 1.9}
                    className={isActive ? "scale-110 transition" : "transition"}
                  />
                  {t.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
