import type { Metadata } from "next";
import { Suspense } from "react";
import { DeadlinesView } from "@/components/deadlines/DeadlinesView";
import { listAssignments } from "@/lib/assignments";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Deadlines",
  description:
    "Track upcoming assignment deadlines, prioritize academic tasks, and stay organized with StudyTrack.",
};

export default function DeadlinesPage() {
  return (
    // With cacheComponents on, anything that reads the session must sit inside Suspense.
    <Suspense fallback={<p className="text-slate-600">Loading your deadlines…</p>}>
      <Deadlines />
    </Suspense>
  );
}

// Loads the signed-in student's assignments on the server. Grouping them into
// overdue / due today / upcoming happens in the browser, in the student's time zone.
async function Deadlines() {
  const user = await requireUser();
  const assignments = await listAssignments(user.id);
  return <DeadlinesView assignments={assignments} />;
}
