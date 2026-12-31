# Rename and merge Movements

I used "Bench" for months before settling on "Bench press". I want to fix the name once, see the whole history together and keep every set I recorded. When two names have different Movement settings, I want to see the differences and choose what to keep.

## Scope

Use the [exact Movement name](2026-12-31-introduce-movements.md#what-a-movement-represents) in the current profile. Trim the new name and check it against saved names and all occurrences. Keep editing a [single occurrence](../../../src/app/workouts/exercise-editor/exercise-editor-screen.tsx) available for a correction that applies only to one workout.

Offer a separate profile-wide action from [Library > Movements](2026-12-31-introduce-movements.md#library-and-recording) through the existing [Exercise Data editor](../specs/2026-12-27-redesign-exercise-data.md). Preview the old and new names and how many occurrences, Sessions and Templates will change. Include program steps when [Programs](../stories/2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) are available.

- **Unused name.** Rename all matching occurrences and move any saved entry to the new title, including an independently saved name without settings.
- **Existing name.** Offer an explicit merge with a chance to cancel. Combine the histories under the destination title. If both names occur in the same workout, keep both entries, each with its own ID, order, sets, results, timing and notes.
- **Saved names.** If either name was independently saved, keep the resulting name saved. Merging two titles drawn only from workouts creates no separate definition.

## Choosing the resulting settings

| Configurations | Starting point |
| --- | --- |
| Neither title has one | Leave the merged movement unconfigured. |
| Only one title has one | Suggest that configuration. Label the other "No configuration". Include its recorded sets in the preview. |
| Both are identical | Retain the common configuration. |
| They differ | Choose either whole configuration, then adjust it in the usual editor before confirming. |

An explicitly saved default counts as configured. A name-only entry counts as unconfigured. Where a legacy muscle share is blank, show it as blank. Keep both original values visible beside the corresponding editable field throughout adjustment. Label them by title, emphasize differences and subdue identical values. For example, while adjusting tension to 80%, I can still see 75% for "Bench" and 85% for "Bench press". Neither stored definition changes while editing. Individual copy buttons are unnecessary.

Build the comparison here first. A program import can later reuse it to compare the recipient's settings with the author's. Choosing "Keep both" during import creates a separate incoming name. Only a deliberate later merge should combine its history with an existing movement.

## Review before applying

Use the same [preview and safeguards](2026-12-31-protect-movement-settings.md) as ordinary edits. Include records from both titles, even when only one has settings. Show what happens to history, suggestions and Progress. Offer a backup before a merge, require explicit confirmation of destructive changes and keep Cancel available. If the source has no occurrences, still show what happens to its saved definition. There is no merge undo.

## Acceptance direction

- Rename "Bench" to an unused title across several Sessions and Templates. Reopen the profile and verify that Library, previous results and Progress use the new title. Prefill stays separate for distinct Exercise occurrences. Leave "Bench press", comments containing "Bench" and other profiles untouched.
- Merge "Bench" into "Bench press" with both in one Session. A recorded 60 kg x 8 and 80 kg x 6 remain two sets with the original times and loads. Neither disappears or counts twice.
- Compare conflicting settings, cancel and verify that both histories and definitions remain unchanged. Complete a compatible merge and verify the chosen data and any report changes after restart.
- Choose a Time configuration for a merge with a Reps history. Inspect the affected rep counts, change the draft back to Reps and verify the warning clears. Confirming Time removes only the previewed rep counts and preserves all measured durations.
- Check a running set, an affected draft and an unrelated workout. Return from backup without losing edits. Verify that neither completing nor canceling export applies the proposed change.
- Fail or interrupt a write. Recover the entire original state or the confirmed result together. Never leave rewritten titles pointing to the wrong definition.

## Implementation

Start after [Movement identity](2026-12-31-introduce-movements.md) and the [shared review](2026-12-31-protect-movement-settings.md#implementation).

## Add rename and merge

1. Offer a profile-wide action from the editor. Check for collisions in the [Library catalog](../../../src/app/library/catalog.ts) and [saved definitions](../../../src/store/exercise-data-store.ts). Distinguish ordinary edits, an unused title and a merge. Retain the current single-occurrence editor.
2. Follow the [configuration choices](#choosing-the-resulting-settings). Keep both original definitions read-only and visible by field while editing the chosen draft. Distinguish missing, name-only, blank, zero and explicitly saved defaults. Reuse the comparison for [program import](../stories/2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) without invoking a global rename.
3. Include both titles in the preview. Rename only exact matches, move or consolidate the relevant Exercise Data keys and apply only the confirmed field changes. Keep distinct entries even in the same workout. Include program occurrences once supported, preserving prescriptions, Next and Taken. Check incompatible program steps before creating a Session.
4. Reuse the [write safeguards](2026-12-31-protect-movement-settings.md#protect-the-write) for both names. Convert each structured load using its original percentage. Include the saved entry and all renamed occurrences in a single recoverable replacement. Refresh clean editors after success.

## Verification

- Check a saved name with zero occurrences, two name-only entries, and a collision between a name-only entry and a configured Movement. Verify the resulting name survives removal of its final reference.
- Cover case differences, punctuation, Cyrillic names, repeated titles in one workout, a title used only by a Template, no settings, identical settings and conflicting settings. Check the original values as well as the resulting reports and suggestions.
- Exercise single-title edits and merges with the same fixtures. Try both starting definitions and adjust a share while both originals stay visible. Verify actual removal counts, overlapping consequences, reversing a draft choice and no warnings for absent data. Filter the affected list and return without losing the draft.
- Convert two bodyweight-only sets at 80 kg with original rates of 50% and 100%. Expect 40 kg and 80 kg respectively after confirmed conversion. Verify that Cancel preserves both inputs and that a rate edit alone leaves both measurements intact.
- Exercise a running set under either name, an unsaved draft in another tab, an unchanged editor, an unrelated timer and an active rest interval. Change a record while the preview is open. Verify a stale confirmation cannot write.
- Check backup preselection and return after export, cancellation and failure. Verify that skipping backup still requires confirmation and restoring the selected collections on disposable data restores both original histories.
- Test two profiles, a stale preview, cancellation, a denied write, interrupted replacement, retry, restart and a backup round trip with synthetic data. Verify that a single-occurrence edit still affects only its own workout.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check both languages, large text, themes and screen reader labels for the comparison and confirmation. Capture before and after with the same records. Record iOS results when available.

[Workout implementation order](../README.md#workout-implementation-order)
