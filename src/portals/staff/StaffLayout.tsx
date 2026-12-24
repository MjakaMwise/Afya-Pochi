import { Navigate, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Gavel,
  LayoutDashboard,
  PlusCircle,
  ScrollText,
  ShieldAlert,
  LogOut,
  Stethoscope,
} from "lucide-react";
import { Avatar, Badge } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { facilities } from "@/shared/mock/catalog";
import { roleMeta } from "./roles";

const clinicNav = [
  { to: "/staff", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/staff/issue", label: "Issue Points", icon: PlusCircle },
  { to: "/staff/audit", label: "Audit Trail", icon: ScrollText },
  { to: "/staff/disputes", label: "Fraud Queue", icon: ShieldAlert },
];

/** A supervisor belongs to no clinic: nothing to issue, but all claims to see. */
const supervisorNav = [
  { to: "/staff/disputes", label: "Claims to Decide", icon: Gavel, end: true },
  { to: "/staff/audit", label: "Audit Trail", icon: ScrollText },
];

export default function StaffLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const staffUser = useDataStore((s) => s.staffUser);
  const logout = useDataStore((s) => s.staffLogout);

  if (!staffUser) return <Navigate to="/staff/login" replace />;

  const nav = staffUser.role === "supervisor" ? supervisorNav : clinicNav;
  if (!nav.some((n) => n.to === pathname.replace(/\/$/, "")))
    return <Navigate to={nav[0].to} replace />;

  const workplace =
    facilities.find((f) => f.id === staffUser.facilityId)?.name ?? "All clinics";
  const signOut = () => {
    logout();
    navigate("/staff/login");
  };

  return (
    <div className="flex flex-1 bg-canvas">
      {/* Sidebar */}
      <aside className="sticky top-9 hidden h-[calc(100vh-2.25rem)] w-64 shrink-0 flex-col border-r border-slate-100 bg-white p-5 md:flex">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white">
            <Stethoscope size={18} />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-800">Afya Pochi</p>
            <p className="text-[11px] text-slate-500">Clinic portal</p>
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
              <p className="truncate text-[11px] text-slate-500">{workplace}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-500 hover:bg-white"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="border-b border-slate-100 bg-white px-5 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-800">
                {workplace}
              </span>
              <Badge tone={roleMeta[staffUser.role].tone}>
                {roleMeta[staffUser.role].label}
              </Badge>
            </div>
            <button
              onClick={signOut}
              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500 md:hidden"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
          {/* Mobile nav */}
          <nav className="-mx-2 mt-2 flex md:hidden">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  `flex flex-1 flex-col items-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold ${
                    isActive ? "bg-brand-50 text-brand-700" : "text-slate-500"
                  }`
                }
              >
                <n.icon size={18} />
                {n.label}
              </NavLink>
            ))}
          </nav>
        </header>

        {/* The key starts every screen afresh for another person. */}
        <main key={staffUser.id} className="flex-1 p-5 lg:p-8">
          <div className="mx-auto max-w-5xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
