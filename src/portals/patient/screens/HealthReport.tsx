import { useState } from "react";
import { Sparkles, Wand2, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge, Button, Card, HealthRing, Select } from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import {
  generateHealthReport,
} from "@/shared/store/dataStore";
import { healthScoreColor } from "@/shared/lib/format";
import type { HealthReport as Report } from "@/shared/types";

export default function HealthReport() {
  const navigate = useNavigate();
  const { children } = useActiveParent();
  const [childId, setChildId] = useState(children[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<Report | null>(null);

  const child = children.find((c) => c.id === childId);

  const run = async () => {
    if (!child) return;
    setLoading(true);
    setReport(null);
    const res = await generateHealthReport(child);
    setReport(res);
    setLoading(false);
  };

  return (
    <div className="space-y-4 pt-2">
      <button
        onClick={() => navigate("/app")}
        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500"
      >
        <ArrowLeft size={16} /> Home
      </button>

      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-accent text-white">
          <Sparkles size={24} />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">
            AI Health Report
          </h1>
          <p className="text-sm text-slate-500">Powered by Gemini · mock</p>
        </div>
      </header>

      <Card className="space-y-3">
        <label className="block text-sm font-semibold text-slate-700">
          Choose a child
        </label>
        <Select value={childId} onChange={(e) => setChildId(e.target.value)}>
          {children.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Button
          block
          size="lg"
          icon={<Wand2 size={18} />}
          onClick={run}
          disabled={loading}
        >
          {loading ? "Analysing…" : "Generate my health report"}
        </Button>
      </Card>

      {/* Loading skeleton */}
      {loading && (
        <Card className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-24 w-24 animate-pulse rounded-full bg-slate-100" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-slate-100" />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-7 w-24 animate-pulse rounded-full bg-slate-100"
              />
            ))}
          </div>
        </Card>
      )}

      {/* Result */}
      {report && !loading && (
        <Card className="space-y-5 animate-fade-in">
          <div className="flex items-center gap-4">
            <HealthRing score={report.health_score} size={104} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Health score
              </p>
              <p
                className="text-4xl font-extrabold"
                style={{ color: healthScoreColor(report.health_score) }}
              >
                {report.health_score}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-1 text-sm font-bold text-slate-700">Summary</p>
            <p className="text-sm leading-relaxed text-slate-600">
              {report.health_summary}
            </p>
          </div>

          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">
              Lifestyle recommendations
            </p>
            <div className="flex flex-wrap gap-2">
              {report.lifestyle_recommendations.map((r) => (
                <span
                  key={r}
                  className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-br from-brand to-accent px-4 py-3 text-white">
            <div>
              <p className="text-xs text-white/80">Next milestone reward</p>
              <p className="text-lg font-extrabold">
                +{report.next_milestone_points} pts
              </p>
            </div>
            <Badge tone="green" className="bg-white/20 text-white">
              KES {report.next_milestone_points}
            </Badge>
          </div>
        </Card>
      )}
    </div>
  );
}
