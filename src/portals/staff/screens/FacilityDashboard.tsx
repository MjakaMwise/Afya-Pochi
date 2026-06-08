import { useMemo, useState } from "react";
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
import { useDataStore, facilities } from "@/shared/store/dataStore";

type Period = "daily" | "weekly" | "monthly";

const series: Record<Period, { label: string; points: number }[]> = {
  daily: [
    { label: "Mon", points: 520 },
    { label: "Tue", points: 680 },
    { label: "Wed", points: 450 },
    { label: "Thu", points: 730 },
    { label: "Fri", points: 910 },
    { label: "Sat", points: 340 },
    { label: "Sun", points: 280 },
  ],
  weekly: [
    { label: "W1", points: 2400 },
    { label: "W2", points: 3100 },
    { label: "W3", points: 2750 },
    { label: "W4", points: 3650 },
    { label: "W5", points: 4200 },
    { label: "W6", points: 3900 },
  ],
  monthly: [
    { label: "Jan", points: 9800 },
    { label: "Feb", points: 11200 },
    { label: "Mar", points: 10400 },
    { label: "Apr", points: 13100 },
    { label: "May", points: 14800 },
  ],
};

export default function FacilityDashboard() {
  const auditEntries = useDataStore((s) => s.auditEntries);
  const staffUser = useDataStore((s) => s.staffUser)!;
  const [period, setPeriod] = useState<Period>("weekly");

  const facility = facilities.find((f) => f.id === staffUser.facilityId);

  // Top campaigns by points volume
  const topCampaigns = useMemo(() => {
    const map = new Map<string, number>();
    auditEntries.forEach((e) =>
      map.set(e.campaign, (map.get(e.campaign) ?? 0) + e.points),
    );
    return [...map.entries()]
      .map(([name, points]) => ({ name, points }))
      .sort((a, b) => b.points - a.points);
  }, [auditEntries]);

  // Staff leaderboard
  const { leaderboard, total } = useMemo(() => {
    const map = new Map<string, { points: number; flags: number }>();
    auditEntries.forEach((e) => {
      const cur = map.get(e.staffName) ?? { points: 0, flags: 0 };
      cur.points += e.points;
      if (e.anomalyScore >= 50) cur.flags += 1;
      map.set(e.staffName, cur);
    });
    const list = [...map.entries()]
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.points - a.points);
    const totalPoints = list.reduce((s, l) => s + l.points, 0);
    return { leaderboard: list, total: totalPoints };
  }, [auditEntries]);

  const overLoaded = leaderboard.find((l) => l.points / total > 0.3);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold text-slate-800">
          Facility dashboard
        </h1>
        <p className="text-sm text-slate-500">{facility?.name}</p>
      </header>

      {/* Concentration alert */}
      {overLoaded && (
        <div className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-orange-500" />
          <p className="text-sm text-orange-800">
            <span className="font-bold">{overLoaded.name}</span> issued{" "}
            {Math.round((overLoaded.points / total) * 100)}% of this facility&apos;s
            points — above the 30% concentration threshold. Review recommended.
          </p>
        </div>
      )}

      {/* Points issued over time */}
      <Card>
        <div className="mb-4 flex items-center justify-between">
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
          <BarChart data={series[period]} margin={{ left: -16, right: 8 }}>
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
              formatter={(v: number) => [`${v.toLocaleString()} pts`, "Issued"]}
            />
            <Bar dataKey="points" radius={[8, 8, 0, 0]} fill="#1D9E75" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top campaigns */}
        <Card>
          <h2 className="mb-4 text-sm font-bold text-slate-700">
            Top campaigns by volume
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={topCampaigns}
              layout="vertical"
              margin={{ left: 8, right: 16 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={120}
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
                formatter={(v: number) => [`${v} pts`, "Volume"]}
              />
              <Bar dataKey="points" radius={[0, 6, 6, 0]}>
                {topCampaigns.map((_, i) => (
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
            <h2 className="text-sm font-bold text-slate-700">Staff leaderboard</h2>
          </div>
          <div className="space-y-2">
            {leaderboard.map((s, i) => {
              const share = Math.round((s.points / total) * 100);
              return (
                <div
                  key={s.name}
                  className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5"
                >
                  <span className="w-5 text-sm font-bold text-slate-400">
                    {i + 1}
                  </span>
                  <Avatar name={s.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-800">
                      {s.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {s.points.toLocaleString()} pts · {share}% of facility
                    </p>
                  </div>
                  {s.flags > 0 && (
                    <Badge tone="orange">
                      {s.flags} flag{s.flags === 1 ? "" : "s"}
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
