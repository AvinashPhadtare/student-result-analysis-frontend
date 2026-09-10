import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { Async, Card, SectionTitle, Skeleton } from "@/components/ui-bits";
import { SimpleBarChart } from "@/components/charts";
import { SUBJECTS, apiGet, fmt, pick, pickNum, str } from "@/lib/api";
import { cn } from "@/lib/utils";

type DataRow = Record<string, unknown>;

function useSubjectApi<T>(key: string, path: string) {
  return useQuery<T>({ queryKey: [key], queryFn: () => apiGet<T>(path), retry: false });
}

function matchingRow(data: unknown, subject: string): unknown {
  if (Array.isArray(data)) {
    return data.find((row) => str(pick(row, "Subject", "subject")) === subject);
  }
  if (data && typeof data === "object") {
    const entry = Object.entries(data as DataRow).find(
      ([key]) => key.toLowerCase() === subject.toLowerCase()
    );
    return entry?.[1];
  }
  return undefined;
}

function subjectNumber(data: unknown, subject: string, ...fields: string[]) {
  const row = matchingRow(data, subject);
  if (typeof row === "number" || typeof row === "string") return Number(row) || 0;
  return pickNum(row, ...fields);
}

function subjectPerson(data: unknown, subject: string) {
  const row = matchingRow(data, subject);
  return {
    name: str(pick(row, "Name", "name", "student_name")),
    marks: pickNum(row, "Marks", "marks", "score"),
  };
}

export default function Subjects() {
  useEffect(() => {
    document.title = "Subject Performance \u2014 Student Result Analysis";
  }, []);

  const [selected, setSelected] = useState<(typeof SUBJECTS)[number]>("DSP");
  const averages = useSubjectApi<DataRow>("subjects-average", "/subjects/average");
  const toppers = useSubjectApi<DataRow[]>("subject-toppers", "/subjects/topper");
  const lowest = useSubjectApi<DataRow[]>("subject-lowest", "/subjects/lowest");
  const medians = useSubjectApi<DataRow[]>("subject-median", "/subjects/median");
  const passRates = useSubjectApi<DataRow[]>("subject-pass-percentage", "/subjects/pass-percentage");
  const best = useSubjectApi<DataRow>("subject-best", "/subjects/best");
  const weak = useSubjectApi<DataRow>("subject-weak", "/subjects/weak");

  const averageData = SUBJECTS.map((subject) => ({
    name: subject,
    value: subjectNumber(averages.data, subject, "Average", "average", "avg", "Marks"),
  }));
  const pending =
    averages.isPending || toppers.isPending || lowest.isPending || medians.isPending || passRates.isPending;
  const error = averages.error ?? toppers.error ?? lowest.error ?? medians.error ?? passRates.error;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">Subject performance</h1>
        <p className="mt-2 text-sm text-muted-foreground">Compare outcomes across DSP, DMS, DTE, SML and DST.</p>
      </header>

      <div className="flex gap-1 overflow-x-auto border-b border-border" role="tablist" aria-label="Select subject">
        {SUBJECTS.map((subject) => (
          <button
            key={subject}
            type="button"
            role="tab"
            aria-selected={selected === subject}
            onClick={() => setSelected(subject)}
            className={cn(
              "min-w-16 border-b-2 px-4 py-3 text-sm font-medium transition-colors",
              selected === subject
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {subject}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.45fr]">
        <Card>
          <SectionTitle title="Average marks" subtitle="All subjects, out of 100" />
          <Async isPending={averages.isPending} error={averages.error}>
            <SimpleBarChart data={averageData} activeName={selected} />
          </Async>
        </Card>

        <Card>
          <SectionTitle title="Subject summary" subtitle={`${selected} is highlighted`} />
          <Async isPending={pending} error={error} skeleton={<Skeleton className="h-64" />}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="px-3 py-3 font-medium">Subject</th>
                    <th className="px-3 py-3 font-medium">Topper</th>
                    <th className="px-3 py-3 font-medium">Lowest scorer</th>
                    <th className="px-3 py-3 font-medium">Median</th>
                    <th className="px-3 py-3 font-medium">Pass %</th>
                  </tr>
                </thead>
                <tbody>
                  {SUBJECTS.map((subject) => {
                    const top = subjectPerson(toppers.data, subject);
                    const low = subjectPerson(lowest.data, subject);
                    return (
                      <tr
                        key={subject}
                        className={cn(
                          "border-b border-border/70 transition-colors",
                          selected === subject && "bg-primary/8"
                        )}
                      >
                        <td className="px-3 py-4 font-semibold text-foreground">{subject}</td>
                        <td className="px-3 py-4 text-foreground">
                          {top.name} <span className="text-primary">&middot; {fmt(top.marks)}</span>
                        </td>
                        <td className="px-3 py-4 text-muted-foreground">
                          {low.name} &middot; {fmt(low.marks)}
                        </td>
                        <td className="px-3 py-4 text-foreground">
                          {fmt(subjectNumber(medians.data, subject, "Median", "median"))}
                        </td>
                        <td className="px-3 py-4 text-foreground">
                          {fmt(subjectNumber(passRates.data, subject, "Pass_Percentage", "pass_percentage", "percentage"))}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Async>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="border-primary/50">
          <p className="text-sm text-muted-foreground">Best-performing subject</p>
          <Async isPending={best.isPending} error={best.error} skeleton={<Skeleton className="mt-3 h-10" />}>
            <p className="mt-2 font-serif text-3xl font-bold text-primary">
              {str(pick(best.data, "Subject", "subject", "name"))}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Pass rate {fmt(pickNum(best.data, "Pass_Percentage", "pass_percentage", "PassPercentage"))}%
            </p>
          </Async>
        </Card>
        <Card>
          <p className="text-sm text-muted-foreground">Weakest subject</p>
          <Async isPending={weak.isPending} error={weak.error} skeleton={<Skeleton className="mt-3 h-10" />}>
            <p className="mt-2 font-serif text-3xl font-bold text-foreground">
              {str(pick(weak.data, "Subject", "subject", "name"))}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Pass rate {fmt(pickNum(weak.data, "Pass_Percentage", "pass_percentage", "PassPercentage"))}%
            </p>
          </Async>
        </Card>
      </div>
    </div>
  );
}
