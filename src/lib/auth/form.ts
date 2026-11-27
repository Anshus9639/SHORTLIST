import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

/**
 * Applies field errors returned by a Server Action to a React Hook Form
 * instance so server-side and client-side validation share one UI.
 */
export function applyServerFieldErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  fieldErrors?: Record<string, string[]>,
) {
  if (!fieldErrors) {
    return;
  }

  for (const [field, messages] of Object.entries(fieldErrors)) {
    const message = messages?.[0];

    if (message) {
      form.setError(field as Path<T>, { type: "server", message });
    }
  }
}
