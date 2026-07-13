import data from './devlog.json'

export type DevLogKind = 'added' | 'fixed' | 'improved' | 'changed' | 'chore'

export interface DevLogItem {
  kind: DevLogKind
  text: string
}

export interface DevLogEntry {
  /** Version / milestone label, e.g. "v1.0 — Core game" or "Unreleased". */
  version: string
  /** Day the change was uploaded or patched (ISO `YYYY-MM-DD`). */
  date: string
  items: DevLogItem[]
}

/**
 * Single source of truth for the project development log. The entries live in
 * `devlog.json` (edit that file — no code changes needed). Rendered by the
 * in-app `/devlog` page and mirrored (by hand) in README.md. Newest first.
 */
export const devLog: DevLogEntry[] = data as DevLogEntry[]
