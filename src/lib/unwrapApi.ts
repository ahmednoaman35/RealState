import type { ApiResponse } from '@/types';

/** Supports both `{ success, data, ... }` and a bare payload from the API. */
export function unwrapApiData<T>(body: unknown): T {
  if (
    body !== null &&
    typeof body === 'object' &&
    'data' in body &&
    'success' in body &&
    typeof (body as ApiResponse<T>).success === 'boolean'
  ) {
    return (body as ApiResponse<T>).data as T;
  }
  return body as T;
}
