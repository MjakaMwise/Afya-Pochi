import { useState } from "react";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge, Card, HealthRing, Select } from "@/shared/components";
import { useActiveParent } from "@/shared/store/selectors";
import { today } from "@/shared/lib/dates";
import { ageFromDob, dueText } from "@/shared/lib/format";
import { FEEDING_SOURCE, healthReport } from "@/shared/lib/report";
import { dueVisits } from "@/shared/lib/schedule";

export default function HealthReport() {
  const { children } = useActiveParent();
  const [childId, setChildId] = useState(children[0]?.id ?? "");
  const child = children.find((c) => c.id === childId);
  const report = child && healthReport(child, child.milestones, today());
  const visits = child && dueVisits(child.milestones);

  return (
    <div className="space-y-4 pt-2">
      <Link
        to="/app"
        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500"
      >
        <ArrowLeft size={16} /> Home
      </Link>

      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-accent text-white">
          <ClipboardList size={24} />
        </span>
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">
            Health report
          </h1>
          <p className="text-sm text-slate-500">
            Worked out from the visits of your child
          </p>
        </div>
      </header>

      {!child && (
        <Card className="text-center text-sm text-slate-500">
          No child yet.{" "}
          <Link to="/app/children" className="font-semibold text-brand-700">
            Add a child
          </Link>{" "}
          to see a report.
        </Card>
      )}

      {child && report && visits && (
        <>
          <Card>
            <label className="block space-y-2 text-sm font-semibold text-slate-700">
              <span>Choose a child</span>
              <Select
                value={childId}
                onChange={(e) => setChildId(e.target.value)}
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </label>
          </Card>

          <Card key={child.id} className="space-y-5 animate-fade-in">
            <div className="flex items-center gap-4">
              <HealthRing score={report.score} size={104} />
              <div>
                <p className="text-base font-bold text-slate-800">
                  {child.name}
                </p>
                <p className="text-sm text-slate-500">{ageFromDob(child.dob)}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {visits.done} of {visits.due} visits due so far are done
                </p>
              </div>
            </div>

            <div>
              <p className="mb-1 text-sm font-bold text-slate-700">Summary</p>
              <p className="text-sm leading-relaxed text-slate-600">
                {report.summary}
              </p>
            </div>

            {report.next.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-bold text-slate-700">
                  What to do next
                </p>
                <ul className="space-y-2">
                  {report.next.map(({ milestone, name, points }) => (
                    <li
                      key={milestone.id}
                      className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2"
                    >
                      <span className="text-sm text-slate-700">
                        {name}
                        <span
                          className={`block text-xs ${milestone.status === "overdue" ? "font-semibold text-red-600" : "text-slate-500"}`}
                        >
                          {dueText(milestone.dueDate)}
                        </span>
                      </span>
                      <Badge tone="brand" className="shrink-0">
                        +{points} pts
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {report.feeding && (
              <div>
                <p className="mb-1 text-sm font-bold text-slate-700">Feeding</p>
                <p className="text-sm leading-relaxed text-slate-600">
                  {report.feeding}
                </p>
                <a
                  href={FEEDING_SOURCE.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-brand-700 underline"
                >
                  {FEEDING_SOURCE.title}
                </a>
              </div>
            )}

            <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
              The score only counts visits. This is not medical advice: ask your
              clinic when you are worried.
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
