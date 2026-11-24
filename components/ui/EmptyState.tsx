import type { ReactNode } from "react";

type EmptyStateProps = {
  message: ReactNode;
  /** Optional next step, such as a link to add the first item. */
  action?: ReactNode;
};

// Shown instead of an empty list, so students always know what to do next.
export function EmptyState({ message, action }: EmptyStateProps) {
  return (
    <div className="py-6 text-center">
      <p className="text-slate-600">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
