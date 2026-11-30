import type { ReactNode } from "react";

type CardProps = {
  /** Section heading. Its id labels the section for screen readers. */
  title?: ReactNode;
  titleId?: string;
  /** Optional link or button shown on the right of the heading. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
};

// The white, rounded panel used for every content section in the app.
export function Card({ title, titleId, action, className = "", children }: CardProps) {
  return (
    <section
      aria-labelledby={title && titleId ? titleId : undefined}
      className={`rounded-xl bg-white p-6 shadow-sm ${className}`}
    >
      {(title || action) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h2 id={titleId} className="text-xl font-semibold text-slate-900">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
