# Rename and merge Movements

Start after [Movement identity](../../../tasks/2026-12-31-introduce-movements.md) and the [shared review](../../2026-12-31-protect-movement-settings/plan/implementation.md).

## Add rename and merge

1. Offer a profile-wide action from the editor. Check for collisions in the [Library catalog](../../../../../src/app/library/catalog.ts) and [saved definitions](../../../../../src/store/exercise-data-store.ts). Distinguish ordinary edits, an unused title and a merge. Retain the current single-occurrence editor.
2. Follow the [configuration choices](../README.md#choosing-the-resulting-settings). Keep both original definitions read-only and visible by field while editing the chosen draft. Distinguish missing, name-only, blank, zero and explicitly saved defaults. Reuse the comparison for [program import](../../2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) without invoking a global rename.
3. Include both titles in the preview. Rename only exact matches, move or consolidate the relevant Exercise Data keys and apply only the confirmed field changes. Keep distinct entries even in the same workout. Include program occurrences once supported, preserving prescriptions, Next and Taken. Check incompatible program steps before creating a Session.
4. Reuse the [write safeguards](../../2026-12-31-protect-movement-settings/plan/implementation.md#protect-the-write) for both names. Convert each structured load using its original percentage. Include the saved entry and all renamed occurrences in a single recoverable replacement. Refresh clean editors after success.

## Verification

- Check a saved name with zero occurrences, two name-only entries, and a collision between a name-only entry and a configured Movement. Verify the resulting name survives removal of its final reference.
- Cover case differences, punctuation, Cyrillic names, repeated titles in one workout, a title used only by a Template, no settings, identical settings and conflicting settings. Check the original values as well as the resulting reports and suggestions.
- Exercise single-title edits and merges with the same fixtures. Try both starting definitions and adjust a share while both originals stay visible. Verify actual removal counts, overlapping consequences, reversing a draft choice and no warnings for absent data. Filter the affected list and return without losing the draft.
- Convert two bodyweight-only sets at 80 kg with original rates of 50% and 100%. Expect 40 kg and 80 kg respectively after confirmed conversion. Verify that Cancel preserves both inputs and that a rate edit alone leaves both measurements intact.
- Exercise a running set under either name, an unsaved draft in another tab, an unchanged editor, an unrelated timer and an active rest interval. Change a record while the preview is open. Verify a stale confirmation cannot write.
- Check backup preselection and return after export, cancellation and failure. Verify that skipping backup still requires confirmation and restoring the selected collections on disposable data restores both original histories.
- Test two profiles, a stale preview, cancellation, a denied write, interrupted replacement, retry, restart and a backup round trip with synthetic data. Verify that a single-occurrence edit still affects only its own workout.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check both languages, large text, themes and screen reader labels for the comparison and confirmation. Capture before and after with the same records. Record iOS results when available.

[Story](../README.md) | [Active stories](../../../README.md#active-stories)
