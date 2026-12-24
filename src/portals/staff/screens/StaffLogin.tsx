import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Stethoscope, Mail, Lock, ChevronLeft } from "lucide-react";
import { Button, Card, Field, Input, Badge } from "@/shared/components";
import { useDataStore, facilities } from "@/shared/store/dataStore";
import { staff } from "@/shared/mock/seed";

export default function StaffLogin() {
  const navigate = useNavigate();
  const staffLogin = useDataStore((s) => s.staffLogin);
  const [email, setEmail] = useState("grace@clinic.example");
  const [password, setPassword] = useState("demo1234");

  const previewUser =
    staff.find((s) => s.email.toLowerCase() === email.toLowerCase().trim()) ??
    staff[0];
  const facility = facilities.find((f) => f.id === previewUser.facilityId);

  const submit = () => {
    staffLogin(email);
    navigate("/staff");
  };

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-slate-100 to-canvas px-5 py-12">
      <div className="w-full max-w-md">
        <button
          onClick={() => navigate("/")}
          className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600"
        >
          <ChevronLeft size={14} /> Switch role
        </button>

        <Card className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-white">
              <Stethoscope size={24} />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800">
                Staff sign in
              </h1>
              <p className="text-sm text-slate-500">Afya Pochi clinic portal</p>
            </div>
          </div>

          <Field label="Work email">
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-9"
                placeholder="you@clinic.example"
              />
            </div>
          </Field>

          <Field label="Password">
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-9"
              />
            </div>
          </Field>

          {/* Role + facility preview */}
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
            <div>
              <p className="text-xs text-slate-400">Signing in as</p>
              <p className="text-sm font-bold text-slate-800">
                {previewUser.name}
              </p>
              <p className="text-xs text-slate-500">{facility?.name}</p>
            </div>
            <Badge tone={previewUser.role === "clinic_staff" ? "brand" : "blue"}>
              {previewUser.role === "clinic_staff"
                ? "Clinic Staff"
                : "Mental Health Partner"}
            </Badge>
          </div>

          <Button block size="lg" onClick={submit}>
            Sign in
          </Button>
          <p className="text-center text-xs text-slate-400">
            Demo accounts: grace@clinic.example · daniel@counselling.example
          </p>
        </Card>
      </div>
    </div>
  );
}
