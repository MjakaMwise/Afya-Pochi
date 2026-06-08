import type { ReactNode } from "react";

type Tone =
  | "brand"
  | "green"
  | "amber"
  | "red"
  | "orange"
  | "slate"
  | "blue";

const tones: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700",
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
  orange: "bg-orange-100 text-orange-700",
  slate: "bg-slate-100 text-slate-600",
  blue: "bg-sky-100 text-sky-700",
};

export function Badge({
  children,
  tone = "slate",
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** Points reward badge — always paired with KES peg via title. */
export function PointsBadge({ points }: { points: number }) {
  return (
    <Badge tone="brand">
      +{points} pts
    </Badge>
  );
}
