import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { DemoNotice, ToastHost } from "@/shared/components";
import RoleSelector from "@/RoleSelector";

import PatientLayout from "@/portals/patient/PatientLayout";
import Onboarding from "@/portals/patient/screens/Onboarding";
import Home from "@/portals/patient/screens/Home";
import Earn from "@/portals/patient/screens/Earn";
import Redeem from "@/portals/patient/screens/Redeem";
import History from "@/portals/patient/screens/History";
import Children from "@/portals/patient/screens/Children";
import HealthReport from "@/portals/patient/screens/HealthReport";

import StaffLogin from "@/portals/staff/screens/StaffLogin";
import StaffLayout from "@/portals/staff/StaffLayout";
import IssuePoints from "@/portals/staff/screens/IssuePoints";
import AuditTrail from "@/portals/staff/screens/AuditTrail";
import DisputeQueue from "@/portals/staff/screens/DisputeQueue";

// The chart library is large, and only this screen needs it.
const FacilityDashboard = lazy(
  () => import("@/portals/staff/screens/FacilityDashboard"),
);

export default function App() {
  return (
    <div className="flex min-h-full flex-col">
      <ToastHost />
      <DemoNotice />
      <Routes>
        <Route path="/" element={<RoleSelector />} />

        {/* Patient portal */}
        <Route path="/app/onboarding" element={<Onboarding />} />
        <Route path="/app" element={<PatientLayout />}>
          <Route index element={<Home />} />
          <Route path="earn" element={<Earn />} />
          <Route path="redeem" element={<Redeem />} />
          <Route path="history" element={<History />} />
          <Route path="children" element={<Children />} />
          <Route path="report" element={<HealthReport />} />
        </Route>

        {/* Staff portal */}
        <Route path="/staff/login" element={<StaffLogin />} />
        <Route path="/staff" element={<StaffLayout />}>
          <Route
            index
            element={
              <Suspense
                fallback={<p className="text-sm text-slate-400">Loading…</p>}
              >
                <FacilityDashboard />
              </Suspense>
            }
          />
          <Route path="issue" element={<IssuePoints />} />
          <Route path="audit" element={<AuditTrail />} />
          <Route path="disputes" element={<DisputeQueue />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
