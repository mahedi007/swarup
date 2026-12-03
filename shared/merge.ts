// Deep-merge an admin override onto default content. Arrays are replaced whole.
export function isPlainObject(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && !Array.isArray(v)
}

export function deepMerge<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base
  if (isPlainObject(base) && isPlainObject(override)) {
    const out: Record<string, unknown> = { ...base }
    for (const k of Object.keys(override)) {
      out[k] = k in base ? deepMerge((base as Record<string, unknown>)[k], override[k]) : override[k]
    }
    return out as T
  }
  if (typeof base === 'string' && typeof override !== 'string') return base
  if (Array.isArray(base) && !Array.isArray(override)) return base
  return override as T
}

/** fills {name} placeholders */
export function fill(text: string, vars?: Record<string, string | number>): string {
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))
}

export const CONTENT_KEY = /^(site|copy|questions|groups|dimensions|strategies|traittext|famous|(type|premium):[A-Z]{4})$/
