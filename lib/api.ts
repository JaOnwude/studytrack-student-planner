import "server-only";
import { unstable_rethrow } from "next/navigation";
import { NextResponse } from "next/server";
import { z } from "zod";

// Shared JSON responses for the API routes.

export function unauthorized() {
  return NextResponse.json({ error: "You need to log in." }, { status: 401 });
}

export function notFound(what = "Not found.") {
  return NextResponse.json({ error: what }, { status: 404 });
}

export function validationError(error: z.ZodError) {
  const { formErrors, fieldErrors } = z.flattenError(error);
  return NextResponse.json(
    { error: formErrors[0] ?? "Please fix the highlighted fields.", fieldErrors },
    { status: 400 },
  );
}

/** Reads a JSON body, or returns null when it isn't valid JSON. */
export async function readJson(request: Request): Promise<unknown | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function badJson() {
  return NextResponse.json({ error: "Request body must be JSON." }, { status: 400 });
}

export function serverError() {
  return NextResponse.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
}

/**
 * Wraps a route handler so an unexpected failure (for example the database being
 * unreachable) returns a predictable 500 JSON response instead of an HTML error page.
 * The details are logged on the server and never sent to the browser.
 */
export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (error) {
      unstable_rethrow(error); // let Next.js handle its own control-flow errors
      console.error("API route failed:", error);
      return serverError();
    }
  };
}
