# Introduce Movements

## One source of names

1. The [Library catalog](../../../../../src/app/library/catalog.ts) and [autocomplete input](../../../../../src/app/workouts/exercise-editor/use-all-session-data.ts) currently start from Sessions and Templates. Share a distinct-title selector with the keys in the profile's [Exercise Data store](../../../../../src/store/exercise-data-store.ts). Include Program occurrences when supported. Keep recorded recency separate from mere presence.
2. Retain the [current trimming behavior](../../../../../src/app/workouts/exercise-editor/exercise-editor-screen.tsx) at entry. Use exact keys for lookup, conflicts, [historical previews](../../2026-12-30-copy-set-values-from-history/README.md) and reports. [Automatic prefill](../../../../../src/app/workouts/set-editor/set-prefill.ts) stays tied to the current Exercise occurrence. Keep existing occurrence and set IDs. No rewrite of stored workout titles or new identifier mapping is required.
3. Reuse the [editor](../../../../../src/app/exercise-data-editor/exercise-data-editor.tsx) for Create movement and existing entries. Show saved names without workouts. Keep local title edits separate from global actions. Keep existing conversion safeguards. Deliver removal for referenced titles with the [shared preview](../../2026-12-31-protect-movement-settings/plan/implementation.md) in the next story.

## Saving a name without settings

Extend the existing title-keyed collection. Represent a name-only save explicitly and distinguish it from a fully configured entry, even when the values match the defaults. The [version 3 reader](../../../../../src/store/workout-json.ts) requires tensionPercentage and loadingDistribution. The [workload calculation](../../../../../src/app/progress/report/workload.ts) reads those values for every present key. An empty object is unsafe.

One implementation option is a validated representation with a distinct name-only marker and a common lookup that returns no configuration for that case. Keep existing configured entries readable, including saved defaults. Check the storage version, validation, profile switching, [backup](../../../../../src/store/backup.ts) and [restore](../../../../../src/store/restore.ts) together. Keep existing version 3 imports working. A private marker never travels in the public Program format.

## Verification

- Test exact comparisons, trimmed input, blank names, case variants, internal spaces, Cyrillic, duplicate occurrences, saved-only and reference-only names, last-reference removal and old-name reuse. Compare Library and autocomplete after each write and a restart.
- Check missing configuration, name-only and explicit defaults through selective backup and restore. Cover two profiles, failed saves and an older backup with no new marker. Verify the [acceptance examples](../README.md#acceptance) against actual history and Progress results.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check English and Russian, both themes and enlarged text. Record iOS results when available.

[Story](../README.md) | [Active stories](../../../README.md#active-stories)
