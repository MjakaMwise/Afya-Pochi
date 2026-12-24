import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Pill,
  Video,
  ShieldPlus,
  Ticket,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Building2,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Field,
  FormError,
  Input,
} from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { useDataStore } from "@/shared/store/dataStore";
import { useToastStore } from "@/shared/store/toastStore";
import { partners } from "@/shared/mock/catalog";
import { formatKES, formatPoints } from "@/shared/lib/format";
import type { Partner, Redemption, RedemptionCategory } from "@/shared/types";

const categories: {
  key: RedemptionCategory;
  label: string;
  icon: typeof Pill;
  tone: string;
}[] = [
  { key: "pharmacy", label: "Pharmacy", icon: Pill, tone: "bg-brand-50 text-brand-700" },
  { key: "telemedicine", label: "Telemedicine", icon: Video, tone: "bg-sky-50 text-sky-700" },
  { key: "sha", label: "SHA Contribution", icon: ShieldPlus, tone: "bg-violet-50 text-violet-700" },
  { key: "voucher", label: "Partner Voucher", icon: Ticket, tone: "bg-amber-50 text-amber-700" },
];

type Step = "categories" | "partners" | "form" | "success";

export default function Redeem() {
  const { parent, balance } = useActiveParent();
  const redeemPoints = useDataStore((s) => s.redeemPoints);
  const pushToast = useToastStore((s) => s.push);

  const [step, setStep] = useState<Step>("categories");
  const [category, setCategory] = useState<RedemptionCategory | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [voucher, setVoucher] = useState<Redemption | null>(null);

  const points = Number(amount);
  const missing = partner ? partner.minRedemption - balance : 0;
  const suggestions = partner
    ? [...new Set([partner.minRedemption, 250, 500, 1000])]
        .filter((n) => n >= partner.minRedemption && n <= balance)
        .slice(0, 3)
    : [];

  const pickCategory = (c: RedemptionCategory) => {
    setCategory(c);
    setStep("partners");
  };
  const pickPartner = (p: Partner) => {
    setPartner(p);
    setAmount(String(p.minRedemption));
    setError(null);
    setStep("form");
  };

  const confirm = () => {
    if (!partner) return;
    const result = redeemPoints({
      parentId: parent.id,
      partnerId: partner.id,
      points: amount.trim() === "" ? 0 : points,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setVoucher(result.redemption);
    setStep("success");
    pushToast(`${formatPoints(points)} redeemed at ${partner.name}`);
  };

  const reset = () => {
    setStep("categories");
    setCategory(null);
    setPartner(null);
    setVoucher(null);
    setAmount("");
    setError(null);
  };

  return (
    <div className="space-y-4 pt-2">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-800">Redeem</h1>
        <p className="text-sm text-slate-500">
          Turn wellness points into care for your family.
        </p>
      </header>

      {/* Balance summary */}
      <Card className="flex items-center justify-between bg-gradient-to-br from-brand to-accent text-white">
        <div>
          <p className="text-xs font-medium text-white/80">Available balance</p>
          <p className="text-2xl font-extrabold">{formatKES(balance)}</p>
        </div>
        <p className="text-sm text-white/80">{formatPoints(balance)}</p>
      </Card>

      {/* Step: categories */}
      {step === "categories" && (
        <div className="grid grid-cols-2 gap-3 animate-fade-in">
          {categories.map((c) => (
            <button
              key={c.key}
              onClick={() => pickCategory(c.key)}
              className="flex flex-col items-start gap-3 rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-float"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.tone}`}>
                <c.icon size={22} />
              </span>
              <span className="text-sm font-bold text-slate-800">{c.label}</span>
              <span className="inline-flex items-center text-xs font-semibold text-brand-700">
                View partners <ChevronRight size={14} />
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Step: partners */}
      {step === "partners" && category && (
        <div className="space-y-3 animate-fade-in">
          <BackButton onClick={() => setStep("categories")} label="Categories" />
          {partners
            .filter((p) => p.category === category)
            .map((p) => (
              <button
                key={p.id}
                onClick={() => pickPartner(p)}
                className="flex w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-float"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Building2 size={20} />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-slate-800">
                    {p.name}
                  </span>
                  <span className="block text-xs text-slate-500">
                    From {formatPoints(p.minRedemption)} (
                    {formatKES(p.minRedemption)})
                  </span>
                </span>
                <ChevronRight size={18} className="text-slate-300" />
              </button>
            ))}
          <p className="px-1 text-xs text-slate-500">
            {category === "sha"
              ? "This only shows an idea: the Social Health Authority (SHA) has not agreed to it."
              : "These partners are invented."}
          </p>
        </div>
      )}

      {/* Step: form */}
      {step === "form" && partner && (
        <div className="space-y-4 animate-fade-in">
          <BackButton onClick={() => setStep("partners")} label="Partners" />
          <Card className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Building2 size={20} />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-800">{partner.name}</p>
                <p className="text-xs text-slate-500">
                  From {formatPoints(partner.minRedemption)}
                </p>
              </div>
            </div>

            <Field
              label="Amount to redeem (points)"
              hint={`1 pt = KES 1 · You have ${formatPoints(balance)}`}
            >
              <Input
                type="number"
                inputMode="numeric"
                value={amount}
                min={partner.minRedemption}
                max={balance}
                step={1}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError(null);
                }}
                placeholder={String(partner.minRedemption)}
              />
            </Field>

            <div className="flex gap-2">
              {suggestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    setAmount(String(q));
                    setError(null);
                  }}
                  className="flex-1 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-600 hover:border-brand hover:text-brand-700"
                >
                  {q} pts
                </button>
              ))}
            </div>

            {points > 0 && (
              <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
                <span className="text-slate-500">Your voucher is worth</span>
                <span className="font-bold text-slate-800">
                  {formatKES(points)}
                </span>
              </div>
            )}

            <FormError>
              {missing > 0
                ? `You need ${formatPoints(missing)} more for this partner.`
                : error}
            </FormError>

            <Button block size="lg" onClick={confirm} disabled={missing > 0}>
              Confirm redemption
            </Button>
          </Card>
        </div>
      )}

      {/* Step: success */}
      {step === "success" && partner && voucher && (
        <Card className="flex flex-col items-center py-8 text-center animate-pop-in">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand">
            <CheckCircle2 size={48} />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-slate-800">
            Your voucher is ready
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {formatKES(voucher.points)} for {partner.name}
          </p>

          <div className="mt-5 w-full rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 p-4">
            <Badge tone="amber">Demo voucher</Badge>
            <p className="mt-2 font-mono text-2xl font-bold tracking-wider text-slate-800">
              {voucher.code}
            </p>
            <p className="mt-1 text-xs text-amber-800">
              This code has no value. No shop accepts it.
            </p>
          </div>

          <div className="mt-3 w-full rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">New balance</p>
            <p className="text-2xl font-extrabold text-brand-700">
              {formatKES(balance)}
            </p>
            <Badge tone="brand" className="mt-1">
              {formatPoints(balance)} left
            </Badge>
          </div>
          <Button variant="secondary" block className="mt-5" onClick={reset}>
            Redeem again
          </Button>
          <Link
            to="/app/history"
            className="mt-3 text-sm font-semibold text-brand-700"
          >
            Find this code in your history
          </Link>
        </Card>
      )}
    </div>
  );
}

function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-700"
    >
      <ChevronLeft size={16} /> {label}
    </button>
  );
}
