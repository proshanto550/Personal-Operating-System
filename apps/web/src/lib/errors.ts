/**
 * Error shape returned by the Personal OS API. Mirrors the RFC 7807
 * Problem Details structure the backend emits via its error middleware.
 */
export interface ApiProblem {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  instance?: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly problem: ApiProblem;

  constructor(problem: ApiProblem, message?: string) {
    super(message ?? problem.detail ?? problem.title ?? 'Request failed');
    this.name = 'ApiError';
    this.status = problem.status;
    this.problem = problem;
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

/** Convenience getter for backend `errors` map (RFC 7807 extension). */
export function getApiFieldErrors(
  err: unknown,
): Record<string, string> | undefined {
  if (!isApiError(err)) return undefined;
  const e = err.problem.errors;
  if (!e) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(e)) {
    const first = v[0];
    if (typeof first === 'string') {
      out[k] = first;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}
