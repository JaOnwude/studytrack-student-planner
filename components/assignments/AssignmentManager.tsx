"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AssignmentDTO } from "@/lib/assignments";
import {
  STATUS_LABEL,
  formatDueDate,
  isOverdue,
  summarize,
  todayLocal,
  type AssignmentStatus,
} from "@/lib/assignment-utils";
import { callApi, type FieldErrors } from "@/lib/api-client";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { actionButton, inputClass, primaryButton, secondaryButton } from "@/components/ui/styles";

type Field = "title" | "description" | "dueDate" | "status";

function byDueDate(a: AssignmentDTO, b: AssignmentDTO) {
  return a.dueDate.localeCompare(b.dueDate);
}

export default function AssignmentManager({ initialAssignments }: { initialAssignments: AssignmentDTO[] }) {
  const router = useRouter();
  const [assignments, setAssignments] = useState<AssignmentDTO[]>(initialAssignments);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<AssignmentStatus>("PENDING");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<Field>>({});
  const [busyId, setBusyId] = useState<string | null>(null); // "form" or an assignment id
  const [announcement, setAnnouncement] = useState("");

  const [today] = useState(() => todayLocal());
  const summary = summarize(assignments, today);
  const sortedAssignments = [...assignments].sort(byDueDate);

  // Shows the error, and sends the student to log in again if their session ended.
  function handleFailure(result: { error: string; signedOut?: boolean }) {
    if (result.signedOut) router.push("/login");
    return result.error;
  }

  function resetForm() {
    setTitle("");
    setDescription("");
    setDueDate("");
    setStatus("PENDING");
    setEditingId(null);
    setError("");
    setFieldErrors({});
  }

  function replaceAssignment(updated: AssignmentDTO) {
    setAssignments((current) => current.map((a) => (a.id === updated.id ? updated : a)));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    if (!title.trim() || !dueDate) {
      setFieldErrors({
        ...(!title.trim() && { title: ["Enter an assignment title."] }),
        ...(!dueDate && { dueDate: ["Choose a due date."] }),
      });
      return;
    }

    const payload = { title: title.trim(), description: description.trim(), dueDate };
    setBusyId("form");
    const result =
      editingId !== null
        ? await callApi<{ assignment: AssignmentDTO }, Field>(`/api/assignments/${editingId}`, {
            method: "PATCH",
            body: JSON.stringify({ ...payload, status }),
          })
        : await callApi<{ assignment: AssignmentDTO }, Field>("/api/assignments", {
            method: "POST",
            body: JSON.stringify(payload),
          });
    setBusyId(null);

    if (!result.ok) {
      setError(handleFailure(result));
      setFieldErrors(result.fieldErrors ?? {});
      return;
    }

    if (editingId !== null) {
      replaceAssignment(result.data.assignment);
      setAnnouncement(`Saved changes to "${result.data.assignment.title}".`);
    } else {
      setAssignments((current) => [...current, result.data.assignment]);
      setAnnouncement(`Added "${result.data.assignment.title}".`);
    }
    resetForm();
  }

  function handleEdit(assignment: AssignmentDTO) {
    setEditingId(assignment.id);
    setTitle(assignment.title);
    setDescription(assignment.description);
    setDueDate(assignment.dueDate);
    setStatus(assignment.status);
    setError("");
    setFieldErrors({});
    document.getElementById("title")?.focus();
  }

  async function handleDelete(assignment: AssignmentDTO) {
    if (!window.confirm(`Delete "${assignment.title}"? This can't be undone.`)) return;

    setBusyId(assignment.id);
    const result = await callApi<null>(`/api/assignments/${assignment.id}`, { method: "DELETE" });
    setBusyId(null);

    if (!result.ok) {
      setAnnouncement(handleFailure(result));
      return;
    }
    setAssignments((current) => current.filter((a) => a.id !== assignment.id));
    if (editingId === assignment.id) resetForm();
    setAnnouncement(`Deleted "${assignment.title}".`);
  }

  async function toggleStatus(assignment: AssignmentDTO) {
    const next: AssignmentStatus = assignment.status === "PENDING" ? "COMPLETED" : "PENDING";
    setBusyId(assignment.id);
    const result = await callApi<{ assignment: AssignmentDTO }, Field>(`/api/assignments/${assignment.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: next }),
    });
    setBusyId(null);

    if (!result.ok) {
      setAnnouncement(handleFailure(result));
      return;
    }
    replaceAssignment(result.data.assignment);
    setAnnouncement(`Marked "${assignment.title}" as ${STATUS_LABEL[next].toLowerCase()}.`);
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeader
        title="Assignments"
        description="Organize your assignments and keep track of your deadlines."
      />

      {/* Screen readers hear the result of each add, edit, delete or status change. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <section aria-label="Progress" className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Total assignments" value={summary.total}>
          {summary.overdue > 0 && (
            <p className="mt-1 text-sm font-medium text-red-800">{summary.overdue} overdue</p>
          )}
        </StatCard>

        <StatCard label="Completed" value={summary.completed} tone="success">
          <p className="mt-1 text-sm text-slate-600">{summary.pending} pending</p>
        </StatCard>

        <StatCard
          label="Completion progress"
          value={summary.percent === null ? "Unavailable" : `${summary.percent}%`}
          tone={summary.percent === null ? "muted" : "primary"}
        >
          {summary.percent !== null && (
            <div
              className="mt-3 h-2 rounded-full bg-slate-200"
              role="progressbar"
              aria-label="Assignments completed"
              aria-valuenow={summary.percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="h-2 rounded-full bg-blue-800" style={{ width: `${summary.percent}%` }} />
            </div>
          )}
        </StatCard>
      </section>

      <Card
        title={editingId !== null ? "Edit assignment" : "Add a new assignment"}
        titleId="assignment-form-heading"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="title" className="mb-1 block text-sm font-medium text-slate-700">
              Assignment Title *
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Enter assignment title"
              maxLength={200}
              aria-invalid={Boolean(fieldErrors.title)}
              aria-describedby={fieldErrors.title ? "title-error" : undefined}
              className={inputClass(Boolean(fieldErrors.title))}
              required
            />
            {fieldErrors.title && (
              <p id="title-error" className="mt-1 text-sm text-red-800">
                {fieldErrors.title.join(" ")}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter assignment details"
              rows={3}
              maxLength={2000}
              aria-invalid={Boolean(fieldErrors.description)}
              aria-describedby={fieldErrors.description ? "description-error" : undefined}
              className={inputClass(Boolean(fieldErrors.description))}
            />
            {fieldErrors.description && (
              <p id="description-error" className="mt-1 text-sm text-red-800">
                {fieldErrors.description.join(" ")}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="dueDate" className="mb-1 block text-sm font-medium text-slate-700">
                Due Date *
              </label>
              <input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                aria-invalid={Boolean(fieldErrors.dueDate)}
                aria-describedby={fieldErrors.dueDate ? "dueDate-error" : undefined}
                className={inputClass(Boolean(fieldErrors.dueDate))}
                required
              />
              {fieldErrors.dueDate && (
                <p id="dueDate-error" className="mt-1 text-sm text-red-800">
                  {fieldErrors.dueDate.join(" ")}
                </p>
              )}
            </div>

            {editingId !== null && (
              <div>
                <label htmlFor="status" className="mb-1 block text-sm font-medium text-slate-700">
                  Status
                </label>
                <select
                  id="status"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as AssignmentStatus)}
                  className={inputClass(false)}
                >
                  <option value="PENDING">Pending</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busyId === "form"} className={primaryButton}>
              {busyId === "form" ? "Saving…" : editingId !== null ? "Save changes" : "Add assignment"}
            </button>

            {editingId !== null && (
              <button type="button" onClick={resetForm} className={secondaryButton}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </Card>

      <Card title="My assignments" titleId="assignment-list-heading">
        {sortedAssignments.length === 0 ? (
          <EmptyState message="No assignments yet. Add your first assignment above." />
        ) : (
          <ul className="space-y-4">
            {sortedAssignments.map((assignment) => {
              const overdue = isOverdue(assignment, today);
              const busy = busyId === assignment.id;
              return (
                <li
                  key={assignment.id}
                  className={`rounded-lg border p-5 ${overdue ? "border-red-300 bg-red-50/40" : "border-slate-200"}`}
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-slate-900">{assignment.title}</h3>

                      <p className="mt-2 break-words text-sm text-slate-600">
                        {assignment.description || "No description provided."}
                      </p>

                      <p
                        className={`mt-3 text-sm ${overdue ? "font-medium text-red-800" : "text-slate-600"}`}
                      >
                        Due: {formatDueDate(assignment.dueDate)}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <StatusBadge tone={assignment.status === "COMPLETED" ? "completed" : "pending"}>
                          {STATUS_LABEL[assignment.status]}
                        </StatusBadge>
                        {overdue && <StatusBadge tone="overdue">Overdue</StatusBadge>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleStatus(assignment)}
                        disabled={busy}
                        aria-label={`${assignment.status === "COMPLETED" ? "Mark pending" : "Mark complete"}: ${assignment.title}`}
                        className={actionButton("success")}
                      >
                        {assignment.status === "COMPLETED" ? "Mark Pending" : "Complete"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEdit(assignment)}
                        disabled={busy}
                        aria-label={`Edit: ${assignment.title}`}
                        className={actionButton("primary")}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(assignment)}
                        disabled={busy}
                        aria-label={`Delete: ${assignment.title}`}
                        className={actionButton("danger")}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
