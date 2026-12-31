# Rename and merge Movements

I used "Bench" for months before settling on "Bench press". I want to fix the name once, see the whole history together and keep every set I recorded. When two names have different Movement settings, I want to see the differences and choose what to keep.

## Scope

Use the [exact Movement name](../../tasks/2026-12-31-introduce-movements.md#what-a-movement-represents) in the current profile. Trim the new name and check it against saved names and all occurrences. Keep editing a [single occurrence](../../../../src/app/workouts/exercise-editor/exercise-editor-screen.tsx) available for a correction that applies only to one workout.

Offer a separate profile-wide action from [Library > Movements](../../tasks/2026-12-31-introduce-movements.md#library-and-recording) through the existing [Exercise Data editor](../../specs/2026-12-27-redesign-exercise-data.md). Preview the old and new names and how many occurrences, Sessions and Templates will change. Include program steps when [Programs](../2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) are available.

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

Use the same [preview and safeguards](../../tasks/2026-12-31-protect-movement-settings.md) as ordinary edits. Include records from both titles, even when only one has settings. Show what happens to history, suggestions and Progress. Offer a backup before a merge, require explicit confirmation of destructive changes and keep Cancel available. If the source has no occurrences, still show what happens to its saved definition. There is no merge undo.

## Acceptance direction

- Rename "Bench" to an unused title across several Sessions and Templates. Reopen the profile and verify that Library, previous results and Progress use the new title. Prefill stays separate for distinct Exercise occurrences. Leave "Bench press", comments containing "Bench" and other profiles untouched.
- Merge "Bench" into "Bench press" with both in one Session. A recorded 60 kg x 8 and 80 kg x 6 remain two sets with the original times and loads. Neither disappears or counts twice.
- Compare conflicting settings, cancel and verify that both histories and definitions remain unchanged. Complete a compatible merge and verify the chosen data and any report changes after restart.
- Choose a Time configuration for a merge with a Reps history. Inspect the affected rep counts, change the draft back to Reps and verify the warning clears. Confirming Time removes only the previewed rep counts and preserves all measured durations.
- Check a running set, an affected draft and an unrelated workout. Return from backup without losing edits. Verify that neither completing nor canceling export applies the proposed change.
- Fail or interrupt a write. Recover the entire original state or the confirmed result together. Never leave rewritten titles pointing to the wrong definition.

[Implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
