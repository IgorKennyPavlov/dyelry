# Replace workout enums and migrate saved data

Status: Story

## User Value

Existing sessions, templates and exercise data keep their meaning when an athlete upgrades the app or imports a backup.

## Context

Numeric `Feels` and `Sides` values are stored in nested sets in sessions and templates. `Muscles` values become stringified numeric keys in exercise loading distributions. The three Zustand stores use version 0 JSON. Import currently checks that the expected state key exists and then replaces the file before the store rehydrates.

## Goal

Replace all three TypeScript enums with `as const` catalogs and derived unions. Migrate stored workouts and legacy exports to the new representation.

## Scope

- Update constants, types, Zod schemas, selectors, editors, set labels, and weekly stats together.
- Version the three affected stores and migrate both the default store files and per-user files. Reuse the legacy conversion in import before replacing any live file.
- Enable an ESLint check against `enum` and `const enum` once all three are converted.

## Constraints and Acceptance Direction

- Every legacy feel, side and muscle value maps to the same meaning in the new representation, including `0` for left and the first muscle. Missing side or feel stays absent, and loading percentages, IDs, timestamps and other fields survive.
- Existing files load on upgrade and after a restart or account switch. Legacy and current exports import successfully in the updated app.
- An invalid or unsupported file is reported without replacing live data. An interrupted migration can be retried safely.
- Set editing, templates, Exercise Data, and weekly stats use the new values end to end.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
