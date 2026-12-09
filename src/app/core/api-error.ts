import { HttpErrorResponse } from '@angular/common/http';

/** Converts any HTTP error from the Laravel API into a message the user can read. */
export function apiErrorMessage(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) return 'Something went wrong. Please try again.';
  if (err.status === 0) return 'Cannot reach the server. Check that the API is running.';

  const body = err.error as { message?: string; errors?: Record<string, string[]> } | null;

  if (err.status === 422 && body?.errors) {
    const first = Object.values(body.errors)[0]?.[0];
    if (first) return first;
  }
  if (err.status === 404) return 'The requested item was not found.';
  if (err.status === 429) return 'Too many attempts. Please wait a minute and try again.';
  if (err.status >= 500) return 'Server error. Please try again later.';
  return body?.message ?? 'Request failed.';
}