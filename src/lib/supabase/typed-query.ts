/**
 * Cast helper for Supabase query results where join typing falls back to `never`.
 * Use sparingly — only on Server Component queries with complex select strings.
 */
export function castResult<T>(result: { data: unknown; error: unknown }) {
  return result as { data: T | null; error: Error | null };
}

export function castArray<T>(result: { data: unknown; error: unknown }) {
  return result as { data: T[]; error: Error | null };
}
