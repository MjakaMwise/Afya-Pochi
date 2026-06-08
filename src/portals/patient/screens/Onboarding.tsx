import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Phone,
  ShieldCheck,
  Baby,
  Loader2,
  HeartPulse,
  ArrowLeft,
} from "lucide-react";
import { Button, Card, Field, Input, Select } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import type { Gender } from "@/shared/types";

type Step = 0 | 1 | 2 | 3 | 4;

export default function Onboarding() {
  const navigate = useNavigate();
  const createParent = useDataStore((s) => s.createParent);
  const addChild = useDataStore((s) => s.addChild);

  const [step, setStep] = useState<Step>(0);
  const [phone, setPhone] = useState("+254");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [child, setChild] = useState<{
    name: string;
    dob: string;
    gender: Gender;
  }>({ name: "", dob: "", gender: "female" });

  const finish = () => {
    const parent = createParent({ name, phone, nationalId });
    if (child.name && child.dob) addChild(parent.id, child);
    setStep(4);
    setTimeout(() => navigate("/app"), 2200);
  };

  const progress = ((step + 1) / 5) * 100;

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col bg-canvas px-5 py-6">
      <header className="mb-6 flex items-center gap-3">
        {step > 0 && step < 4 ? (
          <button
            onClick={() => setStep((s) => (s - 1) as Step)}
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
          title="Enter your phone number"
          subtitle="Tutakutumia msimbo wa uthibitisho (OTP)."
        >
          <Field label="Phone number">
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              placeholder="+254 7XX XXX XXX"
            />
          </Field>
          <Button block size="lg" onClick={() => setStep(1)} disabled={phone.length < 12}>
            Send OTP
          </Button>
        </StepShell>
      )}

      {/* Step 1 — OTP */}
      {step === 1 && (
        <StepShell
          icon={<ShieldCheck size={26} />}
          title="Verify the code"
          subtitle={`Enter the 4-digit code sent to ${phone}. (Demo: any 4 digits)`}
        >
          <Field label="One-time code">
            <Input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              placeholder="••••"
              className="text-center text-2xl tracking-[0.5em]"
            />
          </Field>
          <Button block size="lg" onClick={() => setStep(2)} disabled={otp.length < 4}>
            Verify
          </Button>
        </StepShell>
      )}

      {/* Step 2 — KYC */}
      {step === 2 && (
        <StepShell
          icon={<ShieldCheck size={26} />}
          title="Your details"
          subtitle="This helps us verify your identity (KYC)."
        >
          <Field label="Full name">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Amina Wanjiku"
            />
          </Field>
          <Field label="Nambari ya Kitambulisho" hint="National ID number">
            <Input
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value.replace(/\D/g, ""))}
              inputMode="numeric"
              placeholder="e.g. 29381756"
            />
          </Field>
          <Button
            block
            size="lg"
            onClick={() => setStep(3)}
            disabled={!name || nationalId.length < 6}
          >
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
        >
          <Field label="Child's name">
            <Input
              value={child.name}
              onChange={(e) => setChild({ ...child, name: e.target.value })}
              placeholder="e.g. Zawadi Wanjiku"
            />
          </Field>
          <Field label="Date of birth">
            <Input
              type="date"
              value={child.dob}
              onChange={(e) => setChild({ ...child, dob: e.target.value })}
            />
          </Field>
          <Field label="Gender">
            <Select
              value={child.gender}
              onChange={(e) =>
                setChild({ ...child, gender: e.target.value as Gender })
              }
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
            </Select>
          </Field>
          <Button block size="lg" onClick={finish} disabled={!child.name || !child.dob}>
            Finish setup
          </Button>
        </StepShell>
      )}

      {/* Step 4 — KYC in progress */}
      {step === 4 && (
        <div className="flex flex-1 flex-col items-center justify-center text-center animate-fade-in">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand">
            <Loader2 size={42} className="animate-spin" />
          </span>
          <h2 className="mt-5 text-xl font-extrabold text-slate-800">
            KYC verification in progress
          </h2>
          <p className="mt-2 max-w-xs text-sm text-slate-500">
            Tunathibitisha kitambulisho chako. We&apos;re taking you to your
            dashboard — you can start earning right away.
          </p>
        </div>
      )}
    </div>
  );
}

function StepShell({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col animate-fade-in">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        {icon}
      </span>
      <h1 className="mt-4 text-2xl font-extrabold text-slate-800">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      <Card className="mt-6 space-y-4">{children}</Card>
    </div>
  );
}
