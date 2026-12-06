# Replace workout enums and migrate saved data

Status: Story

## User Value

Existing sessions, templates and exercise data keep their meaning when an athlete upgrades the app or imports a backup.

## Context

Numeric `Feels` and `Sides` values are stored in nested sets in sessions and templates. `Muscles` values become stringified numeric keys in exercise loading distributions. The three Zustand stores use version 0 JSON. Import currently checks that the expected state key exists and then replaces the file before the store rehydrates.

## Goal

Replace all three TypeScript enums with `as const` catalogs and derived unions. Store their current member names as stable strings in version 1 and migrate version 0 data automatically.

## Scope

- Update constants, types, Zod schemas, selectors, editors, set labels, and weekly stats together.
- Run the same version 0 migration when loading a default or per-user store and when importing a backup. Write and export version 1 only.
- Enable an ESLint check against `enum` and `const enum` once all three are converted.

## Constraints and Acceptance Direction

- Every legacy feel, side and muscle value maps to the same meaning in the new representation, including `0` for left and the first muscle. Missing side or feel stays absent, and loading percentages, IDs, timestamps and other fields survive.
- Existing files load on upgrade and after a restart or account switch. The updated app imports version 0 and version 1 backups and exports version 1.
- An unknown enum value or conflicting key causes the whole affected file to be rejected before any write. The error identifies the affected store or import and the offending value or key. The original file and live data stay intact, and an interrupted migration can be retried safely.
- Set editing, templates, Exercise Data, and weekly stats use the new values end to end.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
