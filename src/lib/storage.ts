// localStorage helpers — wrapped so private browsing never crashes the app
function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

const PROGRESS = 'swarup.progress.v1'
const MINE = 'swarup.results.v1'
const ADMIN = 'swarup.admin.token'

export interface Progress {
  answers: Record<number, number>
  page: number
}
export const progress = {
  get: () => read<Progress>(PROGRESS, { answers: {}, page: 0 }),
  set: (p: Progress) => write(PROGRESS, p),
  clear: () => {
    try {
      localStorage.removeItem(PROGRESS)
    } catch {
      /* ignore */
    }
  },
}

export interface SavedResult {
  id: string
  code: string
  at: number
}
export const myResults = {
  list: () => read<SavedResult[]>(MINE, []),
  add: (r: SavedResult) => {
    const list = myResults.list().filter((x) => x.id !== r.id)
    write(MINE, [r, ...list].slice(0, 20))
  },
}

export const adminToken = {
  get: () => read<string | null>(ADMIN, null),
  set: (t: string | null) => write(ADMIN, t),
}
