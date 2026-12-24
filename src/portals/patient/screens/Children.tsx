import { useState } from "react";
import { Plus, Activity, UserPlus } from "lucide-react";
import {
  Avatar,
  Button,
  Card,
  Drawer,
  FormError,
} from "@/shared/components";
import { useActiveParent, type ChildView } from "@/shared/store/selectors";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import {
  ageFromDob,
  firstName,
  formatDate,
  healthScoreColor,
} from "@/shared/lib/format";
import { ChildFields, type ChildForm } from "../ChildFields";

const emptyForm: ChildForm = { name: "", dob: "", gender: "female" };

const lastVisit = (child: ChildView) =>
  child.milestones
    .map((m) => m.recordedOn ?? "")
    .sort()
    .pop();

export default function Children() {
  const { parent, children } = useActiveParent();
  const addChild = useDataStore((s) => s.addChild);
  const pushToast = useToastStore((s) => s.push);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const result = addChild({ parentId: parent.id, ...form });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    pushToast(`${firstName(result.child.name)} added to your family`);
    setForm(emptyForm);
    setError(null);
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
              {children.length} linked to {firstName(parent.name)}&apos;s wallet
            </p>
          </div>
          <Button size="sm" icon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Add
          </Button>
        </header>

        <div className="space-y-3">
          {children.map((c) => {
            const last = lastVisit(c);
            return (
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
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                    <Activity size={12} />{" "}
                    {last
                      ? `Last visit ${formatDate(last)}`
                      : "No visit confirmed yet"}
                  </p>
                </div>
                <div className="text-center">
                  <p
                    className="text-2xl font-extrabold leading-none"
                    style={{
                      color:
                        c.healthScore === null
                          ? "#94a3b8"
                          : healthScoreColor(c.healthScore),
                    }}
                  >
                    {c.healthScore ?? "–"}
                  </p>
                  <p className="text-[10px] font-semibold uppercase text-slate-500">
                    Health
                  </p>
                </div>
              </Card>
            );
          })}

          <button
            onClick={() => setOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 py-5 text-sm font-semibold text-slate-500 hover:border-brand hover:text-brand-700"
          >
            <UserPlus size={18} /> Add a child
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
          <ChildFields
            value={form}
            onChange={(next) => {
              setForm(next);
              setError(null);
            }}
          />
          <p className="rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-700">
            Children never hold their own wallet. All points go to{" "}
            {firstName(parent.name)}&apos;s account.
          </p>
          <FormError>{error}</FormError>
          <Button block size="lg" onClick={submit}>
            Add child
          </Button>
        </div>
      </Drawer>
    </>
  );
}
