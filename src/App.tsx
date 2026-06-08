import { Navigate, Route, Routes } from "react-router-dom";
import { ToastHost } from "@/shared/components";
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
import FacilityDashboard from "@/portals/staff/screens/FacilityDashboard";
import IssuePoints from "@/portals/staff/screens/IssuePoints";
import AuditTrail from "@/portals/staff/screens/AuditTrail";
import DisputeQueue from "@/portals/staff/screens/DisputeQueue";

export default function App() {
  return (
    <>
      <ToastHost />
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
          <Route index element={<FacilityDashboard />} />
          <Route path="issue" element={<IssuePoints />} />
          <Route path="audit" element={<AuditTrail />} />
          <Route path="disputes" element={<DisputeQueue />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
