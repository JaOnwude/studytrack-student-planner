"use client";

import { useSyncExternalStore } from "react";
import { formatSessionTime } from "@/lib/study-session-utils";

// Times must be shown in the viewer's time zone, which the server doesn't know.
// useSyncExternalStore returns false while rendering on the server and during
// hydration, then true in the browser, so the time is only formatted client-side.
const noSubscribe = () => () => {};

export function useIsClient() {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

/** A study session time, e.g. "Fri, 20 Nov 2026, 14:00", in the viewer's own time zone. */
export function LocalTime({ iso }: { iso: string }) {
  const isClient = useIsClient();
  return <time dateTime={iso}>{isClient ? formatSessionTime(iso) : "…"}</time>;
}
