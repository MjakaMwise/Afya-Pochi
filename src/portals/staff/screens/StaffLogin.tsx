import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Stethoscope, ChevronLeft } from "lucide-react";
import { Badge, Button, Card, Field, Select } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { facilities, staff } from "@/shared/mock/catalog";
import { roleMeta } from "../roles";

const workplaces = [
  ...facilities.map((f) => ({
    name: f.name,
    people: staff.filter((s) => s.facilityId === f.id),
  })),
  { name: "All clinics", people: staff.filter((s) => !s.facilityId) },
];

export default function StaffLogin() {
  const navigate = useNavigate();
  const staffLogin = useDataStore((s) => s.staffLogin);
  const [staffId, setStaffId] = useState(staff[0].id);

  const person = staff.find((s) => s.id === staffId)!;
  const workplace = workplaces.find((w) => w.people.includes(person))!;

  const submit = () => {
    staffLogin(staffId);
    navigate("/staff");
  };

  return (
    <div className="flex flex-1 items-center justify-center bg-gradient-to-br from-slate-100 to-canvas px-5 py-12">
      <div className="w-full max-w-md">
        <button
          onClick={() => navigate("/")}
          className="mb-4 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700"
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

          <Field
            label="Who do you want to be?"
            hint="These people are invented, so the demo needs no password."
          >
            <Select
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
            >
              {workplaces.map((w) => (
                <optgroup key={w.name} label={w.name}>
                  {w.people.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </Field>

          {/* Role + facility preview */}
          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3">
            <div>
              <p className="text-xs text-slate-500">Signing in as</p>
              <p className="text-sm font-bold text-slate-800">{person.name}</p>
              <p className="text-xs text-slate-500">{workplace.name}</p>
            </div>
            <Badge tone={roleMeta[person.role].tone}>
              {roleMeta[person.role].label}
            </Badge>
          </div>

          <Button block size="lg" onClick={submit}>
            Sign in
          </Button>
        </Card>
      </div>
    </div>
  );
}
