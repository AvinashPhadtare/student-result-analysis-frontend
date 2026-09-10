import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  apiGet,
  fmt,
  pick,
  pickNum,
  str,
  studentName,
  studentPct,
  type StudentRow,
} from "@/lib/api";
import { Async, Card, SectionTitle, Skeleton } from "@/components/ui-bits";
import { CHART_COLORS, DonutChart, SimpleBarChart } from "@/components/charts";

function useApi<T>(key: string, path: string) {
  return useQuery<T>({
    queryKey: [key],
    queryFn: () => apiGet<T>(path),
    retry: false,
  });
}

function StatCard({
  label,
  value,
  suffix,
  tone,
}: {
  label: string;
  value: string;
  suffix?: string;
  tone?: "pass" | "fail" | "brand";
}) {
  const color =
    tone === "pass" ? "text-pass" : tone === "fail" ? "text-fail" : "text-primary";
  return (
    <Card className="p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className={`mt-2 text-3xl font-extrabold tracking-tight ${color}`}>
        {value}
        {suffix && value !== "\u2014" ? (
          <span className="ml-0.5 text-lg font-bold">{suffix}</span>
        ) : null}
      </p>
    </Card>
  );
}

export default function Home() {
  useEffect(() => {
    document.title = "Class Dashboard \u2014 Student Result Analysis";
  }, []);

  const stats = useApi<Record<string, unknown>>("class-statistics", "/class/statistics");
  const averages = useApi<Record<string, number>>("subjects-average", "/subjects/average");
  const grades = useApi<Array<Record<string, unknown>>>(
    "grade-distribution",
    "/class/grade-distribution"
  );
  const passFail = useApi<Record<string, unknown>>(
    "pass-fail-pct",
    "/class/pass-fail-percentage"
  );
  const students = useApi<StudentRow[]>("students-all", "/students/");
  const top5 = useApi<StudentRow[]>("top5", "/students/top5");
  const last5 = useApi<StudentRow[]>("last5", "/students/last5");
  const best = useApi<Record<string, unknown>>("subject-best", "/subjects/best");
  const weak = useApi<Record<string, unknown>>("subject-weak", "/subjects/weak");
  const toppers = useApi<Array<Record<string, unknown>>>("subject-toppers", "/subjects/topper");
  const lowest = useApi<Array<Record<string, unknown>>>("subject-lowest", "/subjects/lowest");
  const medians = useApi<Array<Record<string, unknown>>>("subject-median", "/subjects/median");

  const s = stats.data;
  const statCards = [
    {
      label: "Total students",
      value: s ? String(pickNum(s, "Total_Students", "total_students", "students")) : "\u2014",
    },
    {
      label: "Class average",
      value: s ? fmt(pickNum(s, "Class_Average", "class_average", "average")) : "\u2014",
      suffix: "%",
    },
    {
      label: "Highest",
      value: s ? fmt(pickNum(s, "Highest_Percentage", "highest_percentage", "highest")) : "\u2014",
      suffix: "%",
    },
    {
      label: "Lowest",
      value: s ? fmt(pickNum(s, "Lowest_Percentage", "lowest_percentage", "lowest")) : "\u2014",
      suffix: "%",
    },
    {
      label: "Pass",
      value: s ? fmt(pickNum(s, "Pass_Percentage", "pass_percentage", "pass")) : "\u2014",
      suffix: "%",
      tone: "pass" as const,
    },
    {
      label: "Fail",
      value: s ? fmt(pickNum(s, "Fail_Percentage", "fail_percentage", "fail")) : "\u2014",
      suffix: "%",
      tone: "fail" as const,
    },
  ];

  const avgData = Object.entries(averages.data ?? {})
    .filter(([, v]) => typeof v === "number" || !Number.isNaN(Number(v)))
    .map(([name, value]) => ({ name, value: Number(value) ?? 0 }));

  const gradeData = (grades.data ?? []).map((g) => ({
    name: str(pick(g, "Grade", "grade")),
    value: pickNum(g, "Count", "count", "students"),
  }));

  const pf = passFail.data;
  const passFailData = pf
    ? [
        { name: "Pass", value: pickNum(pf, "Pass_Percentage", "pass_percentage", "pass") },
        { name: "Fail", value: pickNum(pf, "Fail_Percentage", "fail_percentage", "fail") },
      ]
    : [];

  const buckets = ["0\u201320", "20\u201340", "40\u201360", "60\u201380", "80\u2013100"];
  const histogram = buckets.map((name) => ({ name, value: 0 }));
  for (const row of students.data ?? []) {
    const p = studentPct(row);
    const idx = Math.min(4, Math.max(0, Math.floor(p / 20)));
    histogram[idx]!.value += 1;
  }

  const subjectRows = (toppers.data ?? []).map((t) => {
    const subject = str(pick(t, "Subject", "subject"));
    const low = (lowest.data ?? []).find(
      (l) => str(pick(l, "Subject", "subject")) === subject
    );
    return {
      subject,
      topName: str(pick(t, "Name", "name")),
      topMarks: pickNum(t, "Marks", "marks"),
      lowName: low ? str(pick(low, "Name", "name")) : "\u2014",
      lowMarks: low ? pickNum(low, "Marks", "marks") : 0,
    };
  });

  return (
    <div className="space-y-10">
      <section>
        <SectionTitle title="Class at a glance" subtitle="Overall performance summary" />
        <Async
          isPending={stats.isPending}
          error={stats.error}
          skeleton={
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {statCards.map((_, i) => (
                <Skeleton key={i} className="h-28" />
              ))}
            </div>
          }
        >
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            {statCards.map((c) => (
              <StatCard key={c.label} {...c} />
            ))}
          </div>
        </Async>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Subject-wise average marks" subtitle="Average out of 100" />
          <Async isPending={averages.isPending} error={averages.error}>
            <SimpleBarChart data={avgData} />
          </Async>
        </Card>
        <Card>
          <SectionTitle title="Grade distribution" subtitle="Students per grade" />
          <Async isPending={grades.isPending} error={grades.error}>
            <DonutChart data={gradeData} />
          </Async>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Pass vs fail" subtitle="Share of the class" />
          <Async isPending={passFail.isPending} error={passFail.error}>
            <DonutChart data={passFailData} innerRadius={0} colors={["#0D9488", "#E11D48"]} />
          </Async>
        </Card>
        <Card>
          <SectionTitle
            title="Percentage distribution"
            subtitle="Students grouped by overall percentage"
          />
          <Async isPending={students.isPending} error={students.error}>
            <SimpleBarChart data={histogram} color="#06B6D4" />
          </Async>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Top performers" subtitle="Highest five overall percentages" />
          <Async
            isPending={top5.isPending}
            error={top5.error}
            skeleton={
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            }
          >
            <ol className="space-y-3">
              {(top5.data ?? []).map((st, i) => (
                <li
                  key={i}
                  className="flex items-center gap-4 rounded-xl border border-border bg-secondary/40 px-4 py-3"
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                  >
                    {i + 1}
                  </span>
                  <span className="flex-1 font-semibold text-foreground">
                    {studentName(st)}
                  </span>
                  <span className="font-bold text-primary">{fmt(studentPct(st))}%</span>
                </li>
              ))}
            </ol>
          </Async>
        </Card>
        <Card>
          <SectionTitle
            title="May need extra support"
            subtitle="Five students to check in with"
          />
          <Async
            isPending={last5.isPending}
            error={last5.error}
            skeleton={
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14" />
                ))}
              </div>
            }
          >
            <ul className="space-y-3">
              {(last5.data ?? []).map((st, i) => (
                <li
                  key={i}
                  className="flex items-center gap-4 rounded-xl border border-border px-4 py-3"
                >
                  <span className="flex-1 font-medium text-foreground">{studentName(st)}</span>
                  <span className="text-sm font-semibold text-muted-foreground">
                    {fmt(studentPct(st))}%
                  </span>
                </li>
              ))}
            </ul>
          </Async>
        </Card>
      </section>

      <section className="space-y-6">
        <SectionTitle title="Subject insights" subtitle="Where the class is strong and weak" />
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-pass/30 bg-pass/6">
            <p className="text-xs font-semibold uppercase tracking-wider text-pass">
              Best performing subject
            </p>
            <Async isPending={best.isPending} error={best.error} skeleton={<Skeleton className="mt-3 h-12" />}>
              <p className="mt-2 text-2xl font-extrabold text-foreground">
                {str(pick(best.data, "Subject", "subject", "name"))}
              </p>
              <p className="text-sm text-muted-foreground">
                Pass rate {fmt(pickNum(best.data, "Pass_Percentage", "pass_percentage", "PassPercentage"))}%
              </p>
            </Async>
          </Card>
          <Card className="border-fail/30 bg-fail/6">
            <p className="text-xs font-semibold uppercase tracking-wider text-fail">
              Weakest subject
            </p>
            <Async isPending={weak.isPending} error={weak.error} skeleton={<Skeleton className="mt-3 h-12" />}>
              <p className="mt-2 text-2xl font-extrabold text-foreground">
                {str(pick(weak.data, "Subject", "subject", "name"))}
              </p>
              <p className="text-sm text-muted-foreground">
                Pass rate {fmt(pickNum(weak.data, "Pass_Percentage", "pass_percentage", "PassPercentage"))}%
              </p>
            </Async>
          </Card>
        </div>

        <Card>
          <SectionTitle title="Topper and lowest scorer per subject" />
          <Async
            isPending={toppers.isPending || lowest.isPending}
            error={toppers.error ?? lowest.error}
            skeleton={<Skeleton className="h-48" />}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="pb-3 pr-4">Subject</th>
                    <th className="pb-3 pr-4">Topper</th>
                    <th className="pb-3 pr-4">Marks</th>
                    <th className="pb-3 pr-4">Lowest scorer</th>
                    <th className="pb-3">Marks</th>
                  </tr>
                </thead>
                <tbody>
                  {subjectRows.map((r) => (
                    <tr key={r.subject} className="border-t border-border">
                      <td className="py-3 pr-4 font-semibold text-foreground">{r.subject}</td>
                      <td className="py-3 pr-4">{r.topName}</td>
                      <td className="py-3 pr-4 font-semibold text-pass">{fmt(r.topMarks)}</td>
                      <td className="py-3 pr-4">{r.lowName}</td>
                      <td className="py-3 font-semibold text-fail">{fmt(r.lowMarks)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Async>
        </Card>

        <Card>
          <SectionTitle title="Subject medians" />
          <Async isPending={medians.isPending} error={medians.error} skeleton={<Skeleton className="h-20" />}>
            <div className="flex flex-wrap gap-3">
              {(medians.data ?? []).map((m, i) => (
                <div key={i} className="rounded-xl border border-border bg-secondary/40 px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {str(pick(m, "Subject", "subject"))}
                  </p>
                  <p className="text-xl font-bold text-primary">
                    {fmt(pickNum(m, "Median", "median"))}
                  </p>
                </div>
              ))}
            </div>
          </Async>
        </Card>
      </section>
    </div>
  );
}
