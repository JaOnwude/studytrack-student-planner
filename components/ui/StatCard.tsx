import type { ReactNode } from "react";

export type StatTone = "primary" | "success" | "danger" | "neutral" | "muted";

const VALUE_CLASS: Record<StatTone, string> = {
  primary: "text-3xl text-blue-600",
  success: "text-3xl text-green-700",
  danger: "text-3xl text-red-800",
  neutral: "text-3xl text-slate-900",
  // For text values such as "Unavailable".
  muted: "text-lg text-slate-600",
};

type StatCardProps = {
  label: string;
  value: ReactNode;
  tone?: StatTone;
  /** Small line under the value, such as "2 overdue". */
  children?: ReactNode;
};

// One number in a summary row (dashboard, assignments, study sessions).
export function StatCard({ label, value, tone = "primary", children }: StatCardProps) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-600">{label}</p>
      <p className={`mt-2 font-bold ${VALUE_CLASS[tone]}`}>{value}</p>
      {children}
    </div>
  );
}
