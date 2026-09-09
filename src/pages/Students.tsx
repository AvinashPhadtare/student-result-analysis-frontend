import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";

import {
  NotFoundError,
  SUBJECTS,
  apiGet,
  fmt,
  pick,
  pickNum,
  str,
  studentName,
  studentPct,
  studentRoll,
  type StudentRow,
} from "@/lib/api";
import { Async, Card, ErrorNote, GradeBadge, SectionTitle, Skeleton } from "@/components/ui-bits";
import { SubjectRadar } from "@/components/charts";

export default function Students() {
  useEffect(() => {
    document.title = "Student Search & Records \u2014 Student Result Analysis";
  }, []);

  const [input, setInput] = useState("");
  const [roll, setRoll] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const student = useQuery<StudentRow>({
    queryKey: ["student", roll],
    queryFn: () => apiGet<StudentRow>(`/students/${encodeURIComponent(roll!)}`),
    enabled: roll !== null && roll !== "",
    retry: false,
  });

  const all = useQuery<StudentRow[]>({
    queryKey: ["students-all"],
    queryFn: () => apiGet<StudentRow[]>("/students/"),
    retry: false,
  });

  const rows = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const list = all.data ?? [];
    const filtered = q
      ? list.filter(
          (s) =>
            studentName(s).toLowerCase().includes(q) || studentRoll(s).toLowerCase().includes(q)
        )
      : list;
    return [...filtered].sort((a, b) => studentPct(b) - studentPct(a));
  }, [all.data, filter]);

  const d = student.data;
  const radar = SUBJECTS.map((subject) => ({
    subject,
    marks: pickNum(d, subject, subject.toLowerCase()),
  }));

  return (
    <div className="space-y-10">
      <section>
        <SectionTitle title="Find a student" subtitle="Search by roll number" />
        <Card>
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              setRoll(input.trim());
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter roll number, e.g. 12"
              className="flex-1 rounded-xl border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              <Search className="size-4" /> Search
            </button>
          </form>

          {roll ? (
            <div className="mt-6">
              {student.isPending ? (
                <Skeleton className="h-64" />
              ) : student.error instanceof NotFoundError ? (
                <div className="rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
                  No student found with roll number &ldquo;{roll}&rdquo;.
                </div>
              ) : student.error ? (
                <ErrorNote message={(student.error as Error).message} />
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-2xl font-extrabold tracking-tight text-foreground">
                        {studentName(d ?? {})}
                      </h3>
                      <GradeBadge grade={str(pick(d, "Grade", "grade"))} />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "Roll no", value: studentRoll(d ?? {}) },
                        { label: "Rank", value: str(pick(d, "rank", "Rank")) },
                        { label: "Percentage", value: `${fmt(studentPct(d ?? {}))}%` },
                      ].map((x) => (
                        <div key={x.label} className="rounded-xl border border-border bg-secondary/40 px-3 py-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {x.label}
                          </p>
                          <p className="mt-1 text-lg font-bold text-primary">{x.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      {radar.map((r) => (
                        <div key={r.subject} className="flex items-center gap-3">
                          <span className="w-12 text-sm font-semibold text-foreground">
                            {r.subject}
                          </span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-[linear-gradient(90deg,#0D9488,#2DD4BF)]"
                              style={{ width: `${Math.min(100, r.marks)}%` }}
                            />
                          </div>
                          <span className="w-10 text-right text-sm text-muted-foreground">
                            {r.marks || "\u2014"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <SubjectRadar data={radar} />
                </div>
              )}
            </div>
          ) : null}
        </Card>
      </section>

      <section>
        <SectionTitle title="All students" subtitle="Sorted by overall percentage" />
        <Card>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter by name or roll number"
            className="mb-4 w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15 sm:max-w-sm"
          />
          <Async isPending={all.isPending} error={all.error} skeleton={<Skeleton className="h-72" />}>
            <div className="max-h-[520px] overflow-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-secondary">
                  <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3">Roll</th>
                    <th className="px-4 py-3">Name</th>
                    {SUBJECTS.map((s) => (
                      <th key={s} className="px-3 py-3">
                        {s}
                      </th>
                    ))}
                    <th className="px-3 py-3">Total</th>
                    <th className="px-4 py-3">%</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s, i) => (
                    <tr key={i} className="border-t border-border hover:bg-secondary/40">
                      <td className="px-4 py-2.5 text-muted-foreground">{studentRoll(s)}</td>
                      <td className="px-4 py-2.5 font-medium text-foreground">{studentName(s)}</td>
                      {SUBJECTS.map((sub) => (
                        <td key={sub} className="px-3 py-2.5">
                          {pickNum(s, sub, sub.toLowerCase()) || "\u2014"}
                        </td>
                      ))}
                      <td className="px-3 py-2.5">{pickNum(s, "Total", "total") || "\u2014"}</td>
                      <td
                        className={`px-4 py-2.5 font-semibold ${
                          studentPct(s) >= 40 ? "text-pass" : "text-fail"
                        }`}
                      >
                        {fmt(studentPct(s))}
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-6 text-center text-muted-foreground">
                        No students match that filter.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Async>
        </Card>
      </section>
    </div>
  );
}
