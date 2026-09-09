import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="font-serif text-xl font-semibold text-foreground">{title}</h2>
      {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function ChartSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-[240px] w-full" />
    </div>
  );
}

export function ErrorNote({ message }: { message?: string }) {
  return (
    <div className="rounded-md border border-destructive/40 bg-destructive/8 px-4 py-3 text-sm text-destructive">
      {message || "Couldn't load this data."}
    </div>
  );
}

/** Renders skeleton / error / content for one section. */
export function Async({
  isPending,
  error,
  skeleton,
  children,
}: {
  isPending: boolean;
  error?: unknown;
  skeleton?: ReactNode;
  children: ReactNode;
}) {
  if (isPending) return <>{skeleton ?? <ChartSkeleton />}</>;
  if (error) return <ErrorNote message={(error as Error)?.message} />;
  return <div className="animate-data-in">{children}</div>;
}

export function GradeBadge({ grade }: { grade: string }) {
  const good = /^(A|B)/i.test(grade);
  const bad = /^(F|E|D)/i.test(grade);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
        good && "bg-pass/12 text-pass",
        bad && "bg-fail/12 text-fail",
        !good && !bad && "bg-secondary text-secondary-foreground",
      )}
    >
      Grade {grade}
    </span>
  );
}
