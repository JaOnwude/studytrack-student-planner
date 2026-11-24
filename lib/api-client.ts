// Browser helper for calling StudyTrack's JSON API routes from client components.

export type FieldErrors<Field extends string = string> = Partial<Record<Field, string[]>>;

export type ApiResult<T, Field extends string = string> =
  { ok: true; data: T } | { ok: false; error: string; fieldErrors?: FieldErrors<Field>; signedOut?: boolean };

type ErrorBody = { error?: string; fieldErrors?: Record<string, string[]> };

// Calls an /api route and returns its JSON, or a readable error message.
// A 401 means the session has ended; callers send the student back to /login.
export async function callApi<T, Field extends string = string>(
  path: string,
  init?: RequestInit,
): Promise<ApiResult<T, Field>> {
  try {
    const response = await fetch(path, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
    if (response.status === 401) {
      return { ok: false, error: "Your session has ended. Please log in again.", signedOut: true };
    }
    const data: unknown = response.status === 204 ? null : await response.json();
    if (!response.ok) {
      const body = (data ?? {}) as ErrorBody;
      return {
        ok: false,
        error: body.error ?? "Something went wrong.",
        fieldErrors: body.fieldErrors as FieldErrors<Field> | undefined,
      };
    }
    return { ok: true, data: data as T };
  } catch {
    return { ok: false, error: "Couldn't reach the server. Check your connection and try again." };
  }
}
