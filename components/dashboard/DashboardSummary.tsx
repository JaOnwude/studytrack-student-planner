"use client";

import Link from "next/link";
import { useState } from "react";
import type { AssignmentDTO } from "@/lib/assignments";
import type { StudySessionDTO } from "@/lib/study-sessions";
import { formatDueDate, isOverdue, summarize, todayLocal } from "@/lib/assignment-utils";
import { formatDuration, isPastPlanned, summarizeSessions } from "@/lib/study-session-utils";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { LocalTime } from "@/components/ui/LocalTime";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { primaryButton } from "@/components/ui/styles";

const UPCOMING_LIMIT = 5;
const SESSION_LIMIT = 3;

const linkClass =
  "rounded-lg px-3 py-2 text-sm font-semibold text-blue-800 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600";

type DashboardSummaryProps = {
  name: string;
  assignments: AssignmentDTO[];
  sessions: StudySessionDTO[];
};

// Client component so "today", "overdue" and session times use the student's own time zone.
export function DashboardSummary({ name, assignments, sessions }: DashboardSummaryProps) {
  const [today] = useState(() => todayLocal());
  const [now] = useState(() => new Date());
  const summary = summarize(assignments, today);
  const sessionSummary = summarizeSessions(sessions, now);

  const upcoming = assignments
    .filter((a) => a.status === "PENDING")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, UPCOMING_LIMIT);
  const nextSessions = sessions
    .filter((s) => s.status === "PLANNED" && !isPastPlanned(s, now))
    .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))
    .slice(0, SESSION_LIMIT);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeader title={`Welcome, ${name}`} description="Here's where your coursework stands today." />

      <section aria-label="Summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Pending" value={summary.pending} />
        <StatCard label="Overdue" value={summary.overdue} tone={summary.overdue > 0 ? "danger" : "neutral"} />
        <StatCard label="Completed" value={summary.completed} tone="success" />
        <StatCard
          label="Progress"
          value={summary.percent === null ? "Unavailable" : `${summary.percent}%`}
          tone={summary.percent === null ? "muted" : "primary"}
        />
      </section>

      <Card
        title="Upcoming deadlines"
        titleId="upcoming-heading"
        action={
          <Link href="/assignments" className={linkClass}>
            Manage assignments →
          </Link>
        }
      >
        {upcoming.length === 0 ? (
          <EmptyState
            message={
              summary.total === 0
                ? "You haven't added any assignments yet."
                : "You're all caught up. Nothing is pending."
            }
            action={
              <Link href="/assignments" className={primaryButton}>
                Add an assignment
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-slate-200">
            {upcoming.map((assignment) => {
              const overdue = isOverdue(assignment, today);
              return (
                <li key={assignment.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="min-w-0 break-words font-medium text-slate-900">{assignment.title}</span>
                  <span className="flex items-center gap-2 text-sm text-slate-700">
                    {overdue && <StatusBadge tone="overdue">Overdue</StatusBadge>}
                    Due {formatDueDate(assignment.dueDate)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card
        title="Next study sessions"
        titleId="sessions-heading"
        action={
          <Link href="/study-sessions" className={linkClass}>
            Plan sessions →
          </Link>
        }
      >
        {nextSessions.length === 0 ? (
          <EmptyState
            message="No study sessions planned. Block out some time for your next assignment."
            action={
              <Link href="/study-sessions" className={primaryButton}>
                Plan a study session
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-slate-200">
            {nextSessions.map((session) => (
              <li key={session.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="min-w-0 break-words font-medium text-slate-900">{session.topic}</span>
                <span className="text-sm text-slate-700">
                  <LocalTime iso={session.scheduledAt} /> · {formatDuration(session.durationMinutes)}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-sm text-slate-700">
          {sessionSummary.minutesStudied === 0
            ? "No completed study time yet."
            : `${formatDuration(sessionSummary.minutesStudied)} studied across ${sessionSummary.completed} completed ${
                sessionSummary.completed === 1 ? "session" : "sessions"
              }.`}
        </p>
      </Card>
    </div>
  );
}
