"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { AssignmentDTO } from "@/lib/assignments";
import { formatDueDate, isOverdue, todayLocal } from "@/lib/assignment-utils";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge, type BadgeTone } from "@/components/ui/StatusBadge";
import { primaryButton, secondaryButton } from "@/components/ui/styles";

// A client component so "today", "due today" and "overdue" use the student's own
// time zone. On the server (UTC on Vercel) they would be a day off in the evening
// for students in the Americas.
export function DeadlinesView({ assignments }: { assignments: AssignmentDTO[] }) {
  const [today] = useState(() => todayLocal());

  // Assignments arrive sorted by due date, soonest first.
  const overdue = assignments.filter((a) => isOverdue(a, today));
  const upcoming = assignments.filter((a) => a.status === "PENDING" && a.dueDate >= today);
  const completed = assignments.filter((a) => a.status === "COMPLETED");

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeader
        title="Assignment Deadlines"
        description="Monitor your upcoming deadlines and stay on top of your academic work."
      />

      <section aria-label="Deadline summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total assignments" value={assignments.length} tone="neutral" />
        <StatCard label="Upcoming" value={upcoming.length} />
        <StatCard label="Overdue" value={overdue.length} tone={overdue.length > 0 ? "danger" : "neutral"} />
        <StatCard label="Completed" value={completed.length} tone="success" />
      </section>

      <DeadlineSection
        id="overdue-heading"
        title="Overdue assignments"
        count={overdue.length}
        emptyMessage="You have no overdue assignments. Great work!"
      >
        {overdue.map((assignment) => (
          <AssignmentRow key={assignment.id} assignment={assignment} label="Overdue" tone="overdue" />
        ))}
      </DeadlineSection>

      <DeadlineSection
        id="upcoming-heading"
        title="Upcoming assignments"
        count={upcoming.length}
        emptyMessage="No upcoming deadlines. Add an assignment to get started."
      >
        {upcoming.map((assignment) => {
          const dueToday = assignment.dueDate === today;
          return (
            <AssignmentRow
              key={assignment.id}
              assignment={assignment}
              label={dueToday ? "Due today" : "Upcoming"}
              tone={dueToday ? "warning" : "planned"}
            />
          );
        })}
      </DeadlineSection>

      <DeadlineSection
        id="completed-heading"
        title="Completed assignments"
        count={completed.length}
        emptyMessage="Completed assignments will appear here."
      >
        {completed.map((assignment) => (
          <AssignmentRow key={assignment.id} assignment={assignment} label="Completed" tone="completed" />
        ))}
      </DeadlineSection>

      <div className="flex flex-wrap gap-3">
        <Link href="/assignments" className={primaryButton}>
          Manage assignments
        </Link>
        <Link href="/dashboard" className={secondaryButton}>
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

type DeadlineSectionProps = {
  id: string;
  title: string;
  count: number;
  emptyMessage: string;
  children: ReactNode;
};

function DeadlineSection({ id, title, count, emptyMessage, children }: DeadlineSectionProps) {
  return (
    <Card
      title={title}
      titleId={id}
      action={
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-800">
          {count}
          <span className="sr-only"> {count === 1 ? "assignment" : "assignments"}</span>
        </span>
      }
    >
      {count === 0 ? (
        <EmptyState message={emptyMessage} />
      ) : (
        <ul className="divide-y divide-slate-200">{children}</ul>
      )}
    </Card>
  );
}

type AssignmentRowProps = { assignment: AssignmentDTO; label: string; tone: BadgeTone };

function AssignmentRow({ assignment, label, tone }: AssignmentRowProps) {
  return (
    <li className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h3 className="break-words font-medium text-slate-900">{assignment.title}</h3>
        <p className="mt-1 text-sm text-slate-600">Due {formatDueDate(assignment.dueDate)}</p>
      </div>
      <StatusBadge tone={tone}>{label}</StatusBadge>
    </li>
  );
}
