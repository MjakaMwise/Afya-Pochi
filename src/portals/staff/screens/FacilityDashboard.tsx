import { useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, AlertTriangle, Trophy } from "lucide-react";
import { Avatar, Badge, Card, SegmentedControl } from "@/shared/components";
import { useDataStore } from "@/shared/store/dataStore";
import { CONCENTRATION_LIMIT, facilities } from "@/shared/mock/catalog";
import { today } from "@/shared/lib/dates";
import { formatPoints, plural } from "@/shared/lib/format";
import { visibleClaims } from "@/shared/lib/points";
import {
  lastDays,
  pointsOverTime,
  STATS_DAYS,
  type Period,
} from "@/shared/lib/stats";

const percent = (share: number) => `${Math.round(share * 100)}%`;

export default function FacilityDashboard() {
  const allClaims = useDataStore((s) => s.data.claims);
  const staffUser = useDataStore((s) => s.staffUser)!;
  const [period, setPeriod] = useState<Period>("weekly");

  const facility = facilities.find((f) => f.id === staffUser.facilityId);
  const claims = visibleClaims(allClaims, staffUser);
  const { topVisits, leaderboard, alert } = lastDays(claims, today());

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-800">
          Facility dashboard
        </h1>
        <p className="text-sm text-slate-500">{facility?.name}</p>
      </header>

      {/* Concentration alert */}
      {alert && (
        <div className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-orange-500" />
          <p className="text-sm text-orange-800">
            <span className="font-bold">{alert.name}</span> issued{" "}
            {percent(alert.share)} of this clinic&apos;s points in the last{" "}
            {STATS_DAYS} days, more than the limit of{" "}
            {percent(CONCENTRATION_LIMIT)}. Take a look at these claims.
          </p>
        </div>
      )}

      {/* Points issued over time */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp size={18} className="text-brand-700" />
            <h2 className="text-sm font-bold text-slate-700">Points issued</h2>
          </div>
          <SegmentedControl
            size="sm"
            options={[
              { label: "Daily", value: "daily" },
              { label: "Weekly", value: "weekly" },
              { label: "Monthly", value: "monthly" },
            ]}
            value={period}
            onChange={setPeriod}
          />
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={pointsOverTime(claims, period, today())} margin={{ left: -16, right: 8 }}>
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "#94a3b8" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "#94a3b8" }}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 12,
              }}
              formatter={(v: number) => [formatPoints(v), "Issued"]}
            />
            <Bar
              dataKey="points"
              radius={[8, 8, 0, 0]}
              fill="#1D9E75"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top campaigns */}
        <Card>
          <h2 className="mb-4 text-sm font-bold text-slate-700">
            Top visits by points, last {STATS_DAYS} days
          </h2>
          {topVisits.length === 0 && <Nothing />}
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={topVisits}
              layout="vertical"
              margin={{ left: 8, right: 16 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={150}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11, fill: "#64748b" }}
              />
              <Tooltip
                cursor={{ fill: "#f1f5f9" }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e2e8f0",
                  fontSize: 12,
                }}
                formatter={(v: number) => [formatPoints(v), "Issued"]}
              />
              <Bar
                dataKey="points"
                radius={[0, 6, 6, 0]}
                maxBarSize={24}
                isAnimationActive={false}
              >
                {topVisits.map((_, i) => (
                  <Cell
                    key={i}
                    fill={["#1D9E75", "#0F6E56", "#37b894", "#79d0b6", "#a7e0cf"][i % 5]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Staff leaderboard */}
        <Card>
          <div className="mb-4 flex items-center gap-2">
            <Trophy size={18} className="text-amber-500" />
            <h2 className="text-sm font-bold text-slate-700">
              Staff leaderboard, last {STATS_DAYS} days
            </h2>
          </div>
          {leaderboard.length === 0 && <Nothing />}
          <div className="space-y-2">
            {leaderboard.map((s, i) => (
              <div
                key={s.id}
                className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5"
              >
                <span className="w-5 text-sm font-bold text-slate-500">
                  {i + 1}
                </span>
                <Avatar name={s.name} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {s.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatPoints(s.points)} · {percent(s.share)} of the clinic
                  </p>
                </div>
                {s.flags > 0 && (
                  <Badge tone="orange">{plural(s.flags, "flag")}</Badge>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Nothing() {
  return (
    <p className="text-sm text-slate-500">No points issued in this time.</p>
  );
}
