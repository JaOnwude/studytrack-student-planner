import type { ReactNode } from "react";

export type BadgeTone = "pending" | "completed" | "planned" | "cancelled" | "overdue" | "warning";

// Text and background pairs that all pass WCAG AA contrast (4.5:1 or better).
const TONE_CLASS: Record<BadgeTone, string> = {
  pending: "bg-yellow-100 text-yellow-900",
  completed: "bg-green-100 text-green-900",
  planned: "bg-blue-100 text-blue-800",
  cancelled: "bg-slate-200 text-slate-800",
  overdue: "bg-red-100 text-red-900",
  warning: "bg-amber-100 text-amber-900",
};

// A small rounded label for an item's status (Pending, Completed, Overdue...).
export function StatusBadge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${TONE_CLASS[tone]}`}>
      {children}
    </span>
  );
}
