import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Home as HomeIcon,
  Gift,
  Sparkles,
  Users,
  Receipt,
  ChevronLeft,
} from "lucide-react";

const tabs = [
  { to: "/app", label: "Home", icon: HomeIcon, end: true },
  { to: "/app/earn", label: "Earn", icon: Sparkles },
  { to: "/app/redeem", label: "Redeem", icon: Gift },
  { to: "/app/children", label: "Children", icon: Users },
  { to: "/app/history", label: "History", icon: Receipt },
];

export default function PatientLayout() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col bg-canvas shadow-xl sm:my-4 sm:min-h-[calc(100vh-2rem)] sm:rounded-3xl sm:overflow-hidden">
      <button
        onClick={() => navigate("/")}
        className="flex items-center gap-1 px-4 pt-4 text-xs font-semibold text-slate-400 hover:text-slate-600"
      >
        <ChevronLeft size={14} /> Switch role
      </button>

      <main className="no-scrollbar flex-1 overflow-y-auto px-4 pb-28 pt-2">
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
                  isActive ? "text-brand-700" : "text-slate-400"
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
