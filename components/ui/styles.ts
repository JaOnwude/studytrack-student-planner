// Shared Tailwind class names, so buttons and inputs look the same on every page.

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

export const primaryButton = `inline-flex justify-center rounded-lg bg-blue-800 px-5 py-3 font-medium text-white hover:bg-blue-900 disabled:opacity-70 ${FOCUS}`;

export const secondaryButton = `inline-flex justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 font-medium text-slate-700 hover:bg-slate-100 ${FOCUS}`;

export type ActionTone = "success" | "primary" | "danger" | "neutral";

const ACTION_TONE: Record<ActionTone, string> = {
  success: "bg-green-50 text-green-900 hover:bg-green-100",
  primary: "bg-blue-50 text-blue-800 hover:bg-blue-100",
  danger: "bg-red-50 text-red-800 hover:bg-red-100",
  neutral: "bg-slate-100 text-slate-800 hover:bg-slate-200",
};

/** Small buttons on a list item (Complete, Edit, Delete...). */
export function actionButton(tone: ActionTone) {
  return `rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-60 ${ACTION_TONE[tone]} ${FOCUS}`;
}

/** Text inputs, textareas and selects, with a red border when the field has an error. */
export function inputClass(hasError: boolean) {
  return `w-full rounded-lg border px-4 py-3 text-slate-900 outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
    hasError ? "border-red-600" : "border-slate-300 focus:border-blue-500"
  }`;
}
