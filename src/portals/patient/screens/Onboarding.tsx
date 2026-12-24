import { useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  Phone,
  ShieldCheck,
  Baby,
  CheckCircle2,
  HeartPulse,
  ArrowLeft,
  UserRound,
} from "lucide-react";
import { Button, Card, Field, FormError, Input } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { addDays, today } from "@/shared/lib/dates";
import { childProblem, freePhone, phoneProblem } from "@/shared/lib/family";
import { firstName } from "@/shared/lib/format";
import { ChildFields, type ChildForm } from "../ChildFields";

type Step = 0 | 1 | 2 | 3 | 4;

/** Every field starts with an invented example, so nobody has to type real details. */
export default function Onboarding() {
  const navigate = useNavigate();
  const createParent = useDataStore((s) => s.createParent);
  const addChild = useDataStore((s) => s.addChild);

  const [step, setStep] = useState<Step>(0);
  const [phone, setPhone] = useState(() =>
    freePhone(useDataStore.getState().data),
  );
  const [code] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const [typedCode, setTypedCode] = useState("");
  const [name, setName] = useState("Zuhura Mfano");
  const [child, setChild] = useState<ChildForm>(() => ({
    name: "Tumaini Mfano",
    dob: addDays(today(), -42), // six weeks old: a visit is due today
    gender: "female",
  }));
  const [error, setError] = useState<string | null>(null);

  const goTo = (next: Step) => {
    setError(null);
    setStep(next);
  };
  const goOn = (problem: string | null, next: Step) =>
    problem ? setError(problem) : goTo(next);

  const finish = (withChild: boolean) => {
    const problem = withChild ? childProblem(child, today()) : null;
    if (problem) return setError(problem);
    const result = createParent({ name, phone });
    if (!result.ok) return setError(result.error);
    if (withChild) addChild({ parentId: result.parent.id, ...child });
    goTo(4);
  };

  const progress = ((step + 1) / 5) * 100;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col bg-canvas px-5 py-6">
      <header className="mb-6 flex items-center gap-3">
        {step < 4 ? (
          <button
            aria-label="Back"
            onClick={() =>
              step === 0 ? navigate("/") : goTo((step - 1) as Step)
            }
            className="rounded-full border border-slate-100 bg-white p-2 text-slate-500"
          >
            <ArrowLeft size={18} />
          </button>
        ) : (
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
            <HeartPulse size={18} />
          </span>
        )}
        <div className="flex-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </header>

      {/* Step 0 — phone */}
      {step === 0 && (
        <StepShell
          icon={<Phone size={26} />}
          title="Enter a sample phone number"
          subtitle="Weka nambari ya mfano. The clinic finds you by this number."
          onSubmit={() =>
            goOn(phoneProblem(useDataStore.getState().data, phone), 1)
          }
        >
          <Field
            label="Phone number"
            hint="Only numbers that start with 0199 work here. They are set aside for tests."
          >
            <Input
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setError(null);
              }}
              inputMode="tel"
              autoComplete="off"
              placeholder="0199 000 201"
            />
          </Field>
          <FormError>{error}</FormError>
          <Button block size="lg" type="submit">
            Continue
          </Button>
        </StepShell>
      )}

      {/* Step 1 — code */}
      {step === 1 && (
        <StepShell
          icon={<ShieldCheck size={26} />}
          title="Verify the code"
          subtitle="A real version would send this code by SMS. The demo shows it here."
          onSubmit={() =>
            goOn(
              typedCode === code ? null : "That is not the code shown above.",
              2,
            )
          }
        >
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-center text-sm text-amber-800">
            Demo code: <strong className="font-mono text-lg">{code}</strong>
          </p>
          <Field label="One-time code">
            <Input
              value={typedCode}
              onChange={(e) => {
                setTypedCode(e.target.value.replace(/\D/g, "").slice(0, 4));
                setError(null);
              }}
              inputMode="numeric"
              autoComplete="off"
              placeholder="••••"
              className="text-center text-2xl tracking-[0.5em]"
            />
          </Field>
          <FormError>{error}</FormError>
          <Button block size="lg" type="submit" disabled={typedCode.length < 4}>
            Verify
          </Button>
        </StepShell>
      )}

      {/* Step 2 — name */}
      {step === 2 && (
        <StepShell
          icon={<UserRound size={26} />}
          title="Your name"
          subtitle="A real version would check your identity here. The demo asks for no ID."
          onSubmit={() => goOn(name.trim() ? null : "Enter a name.", 3)}
        >
          <Field label="Full name" hint="Use an invented name.">
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              autoComplete="off"
              maxLength={60}
              placeholder="e.g. Zuhura Mfano"
            />
          </Field>
          <FormError>{error}</FormError>
          <Button block size="lg" type="submit">
            Continue
          </Button>
        </StepShell>
      )}

      {/* Step 3 — add child */}
      {step === 3 && (
        <StepShell
          icon={<Baby size={26} />}
          title="Add your first child"
          subtitle="Mtoto wako hatakuwa na pochi yake — points zinaenda kwako."
          onSubmit={() => finish(true)}
        >
          <ChildFields
            value={child}
            onChange={(next) => {
              setChild(next);
              setError(null);
            }}
          />
          <FormError>{error}</FormError>
          <Button block size="lg" type="submit">
            Finish
          </Button>
          <Button block variant="ghost" type="button" onClick={() => finish(false)}>
            No child yet
          </Button>
        </StepShell>
      )}

      {/* Step 4 — done */}
      {step === 4 && (
        <div className="flex flex-1 flex-col items-center justify-center text-center animate-fade-in">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand">
            <CheckCircle2 size={42} />
          </span>
          <h2 className="mt-5 text-xl font-extrabold text-slate-800">
            Karibu, {firstName(name)}!
          </h2>
          <p className="mb-6 mt-2 max-w-xs text-sm text-slate-500">
            Your wallet is ready. The first points come when a clinic confirms a
            visit.
          </p>
          <Button size="lg" onClick={() => navigate("/app")}>
            Open my wallet
          </Button>
        </div>
      )}
    </div>
  );
}

function StepShell({
  icon,
  title,
  subtitle,
  onSubmit,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onSubmit: () => void;
  children: ReactNode;
}) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };
  return (
    <div className="flex flex-1 flex-col animate-fade-in">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        {icon}
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-slate-800">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      <Card className="mt-6">
        <form className="space-y-4" onSubmit={submit} noValidate>
          {children}
        </form>
      </Card>
    </div>
  );
}
