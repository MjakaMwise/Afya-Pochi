import { NavLink, Outlet, useNavigate, Navigate } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  ScrollText,
  ShieldAlert,
  LogOut,
  Stethoscope,
} from "lucide-react";
import { Avatar, Badge } from "@/shared/components";
import { useDataStore, facilities } from "@/shared/store/dataStore";

const nav = [
  { to: "/staff", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/staff/issue", label: "Issue Points", icon: PlusCircle },
  { to: "/staff/audit", label: "Audit Trail", icon: ScrollText },
  { to: "/staff/disputes", label: "Fraud Queue", icon: ShieldAlert },
];

export default function StaffLayout() {
  const navigate = useNavigate();
  const staffUser = useDataStore((s) => s.staffUser);
  const logout = useDataStore((s) => s.staffLogout);

  if (!staffUser) return <Navigate to="/staff/login" replace />;

  const facility = facilities.find((f) => f.id === staffUser.facilityId);

  return (
    <div className="flex min-h-full bg-canvas">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-100 bg-white p-5 md:flex">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
            <Stethoscope size={18} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-800">Afya Pochi</p>
            <p className="text-[11px] text-slate-400">Clinic portal</p>
          </div>
        </div>

        <nav className="mt-8 space-y-1">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-500 hover:bg-slate-50"
                }`
              }
            >
              <n.icon size={18} />
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <Avatar name={staffUser.name} size={36} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">
                {staffUser.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {facility?.name}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              navigate("/staff/login");
            }}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-500 hover:bg-white"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-slate-100 bg-white px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-slate-800">
              {facility?.name}
            </span>
            <Badge tone={staffUser.role === "clinic_staff" ? "brand" : "blue"}>
              {staffUser.role === "clinic_staff"
                ? "Clinic Staff"
                : "Mental Health Partner"}
            </Badge>
          </div>
          {/* Mobile nav */}
          <nav className="flex gap-1 md:hidden">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `rounded-lg p-2 ${
                    isActive ? "bg-brand-50 text-brand-700" : "text-slate-400"
                  }`
                }
              >
                <n.icon size={18} />
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="no-scrollbar flex-1 overflow-y-auto p-5 lg:p-8">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
