# Rename and merge exercises

## Implementation direction

1. Trace exact titles from the [Library catalog](../../../../../src/app/library/catalog.ts) to the [Exercise Data store](../../../../../src/store/exercise-data-store.ts), [set suggestions](../../../../../src/app/workouts/set-editor/set-prefill.ts) and [workload reports](../../../../../src/app/progress/report/workload.ts). Resolve the [open questions](../questions.md) before committing to the merge and recovery behavior.
2. Keep the global rename draft in the [Exercise Data editor](../../../../../src/app/exercise-data-editor/exercise-data-editor.tsx). Validate the proposed title with TanStack Form and Zod on Save. Detect collisions against both occurrences and stored definitions. Distinguish an unchanged title from a merge.
3. Derive a preview from the current profile and both titles. Count affected records and list differences in tracking mode, sides, bodyweight percentage, tension and individual muscle shares. Give the comparison component labeled inputs and choices so [program import](../../2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) can reuse it without invoking a global rename.
4. Build replacements by occurrence ID. Update only exact titles and the relevant Exercise Data keys. Keep both entries in a shared workout. Preserve the source order, IDs, measured values, personal notes and timing. Include program occurrences once supported, preserving prescriptions, Next and Taken.
5. Recheck profile ownership and the data shown at confirmation. Follow the [conversion safeguards](../../../../../src/store/convert-loads.ts) for any consequential load change. Use the existing [staged file replacement and recovery](../../../../../src/store/store-files.ts) for all affected collections. Refresh the screens only after a successful write.

## Verification direction

- Cover case differences, punctuation, Cyrillic names, repeated titles in one workout, a title used only by a Template, no settings, identical settings and conflicting settings. Check the original values as well as the resulting reports and suggestions.
- Test two profiles, a stale preview, cancellation, a denied write, interrupted replacement, retry, restart and a backup round trip with synthetic data. Verify that a single-occurrence edit still affects only its own workout.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check both languages, large text, themes and screen reader labels for the comparison and confirmation. Capture before and after with the same records. Record iOS results when available.

[Story](../README.md) | [Open questions](../questions.md)
