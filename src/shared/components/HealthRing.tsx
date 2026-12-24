import { healthScoreColor, healthScoreLabel } from "@/shared/lib/format";

/** Circular 0–100 health-score ring, color-coded green/amber/red. Empty while there is no score. */
export function HealthRing({
  score,
  size = 120,
  stroke = 10,
  showLabel = true,
}: {
  score: number | null;
  size?: number;
  stroke?: number;
  showLabel?: boolean;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - ((score ?? 0) / 100) * c;
  const color = score === null ? "#94a3b8" : healthScoreColor(score);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#EAEFEC"
          strokeWidth={stroke}
        />
        {!!score && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.16,1,0.3,1)" }}
          />
        )}
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          className="font-extrabold leading-none"
          style={{ color, fontSize: size * 0.28 }}
        >
          {score ?? "–"}
        </span>
        {showLabel && (
          <span className="mt-1 text-center text-[10px] font-semibold uppercase leading-tight tracking-wide text-slate-400">
            {score === null ? "Not yet" : healthScoreLabel(score)}
          </span>
        )}
      </div>
    </div>
  );
}
