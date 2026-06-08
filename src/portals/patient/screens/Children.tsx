import { useState } from "react";
import { Plus, Activity, UserPlus } from "lucide-react";
import {
  Avatar,
  Button,
  Card,
  Drawer,
  Field,
  Input,
  Select,
} from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import { ageFromDob, formatDate, healthScoreColor } from "@/shared/lib/format";
import type { Gender } from "@/shared/types";

export default function Children() {
  const { parent, children } = useActiveParent();
  const addChild = useDataStore((s) => s.addChild);
  const pushToast = useToastStore((s) => s.push);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; dob: string; gender: Gender }>(
    { name: "", dob: "", gender: "female" },
  );

  if (!parent) return null;

  const submit = () => {
    if (!form.name || !form.dob) return;
    addChild(parent.id, form);
    pushToast(`${form.name.split(" ")[0]} added to your family`, "success");
    setForm({ name: "", dob: "", gender: "female" });
    setOpen(false);
  };

  return (
    <>
      <div className="space-y-4 pt-2">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-800">
              My children
            </h1>
            <p className="text-sm text-slate-500">
              {children.length} linked to {parent.name.split(" ")[0]}&apos;s
              wallet
            </p>
          </div>
          <Button size="sm" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Add
          </Button>
        </header>

        <div className="space-y-3">
          {children.map((c) => (
            <Card key={c.id} className="flex items-center gap-4">
              <Avatar name={c.name} size={52} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-slate-800">
                  {c.name}
                </p>
                <p className="text-xs text-slate-500">
                  {ageFromDob(c.dob)} ·{" "}
                  {c.gender === "female" ? "Female" : "Male"}
                </p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                  <Activity size={12} /> Last activity{" "}
                  {formatDate(c.lastActivity)}
                </p>
              </div>
              <div className="text-center">
                <p
                  className="text-2xl font-extrabold leading-none"
                  style={{ color: healthScoreColor(c.healthScore) }}
                >
                  {c.healthScore}
                </p>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Health
                </p>
              </div>
            </Card>
          ))}

          <button
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 py-5 text-sm font-semibold text-slate-400 hover:border-brand hover:text-brand-700"
          >
            <UserPlus size={18} /> Add a child sub-profile
          </button>
        </div>
      </div>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Add a child"
        side="bottom"
      >
        <div className="space-y-4">
          <Field label="Child's full name">
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Zawadi Wanjiku"
            />
          </Field>
          <Field label="Date of birth">
            <Input
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
            />
          </Field>
          <Field label="Gender">
            <Select
              value={form.gender}
              onChange={(e) =>
                setForm({ ...form, gender: e.target.value as Gender })
              }
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
            </Select>
          </Field>
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-700">
            Minors never hold their own wallet — all points route to{" "}
            {parent.name.split(" ")[0]}&apos;s account.
          </p>
          <Button block size="lg" onClick={submit}>
            Add child
          </Button>
        </div>
      </Drawer>
    </>
  );
}
