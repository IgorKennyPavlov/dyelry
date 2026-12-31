# Protect changes to Movement settings

I can change how I track a Movement or remove its settings. Before I save, I want to know which results will change, which details will disappear and what I can recover.

Start in the [Movement editor](2026-12-31-introduce-movements.md#removing-a-saved-movement). The same review applies to a [merge](../stories/2026-12-31-rename-and-merge-exercises/README.md) and to [Program import](../stories/2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) when settings change. Removing a configuration means reviewing the return to Reps, bilateral tracking, ordinary weight and no muscle assignments. Removing a name-only save has no effect on recorded fields.

## Consequences for recorded data

The resulting settings apply retroactively. Allow changes between tracking configurations. As the draft changes, recalculate the consequences for the actual records under every affected title. Distinguish three kinds of effect.

| Effect | What to show and apply |
| --- | --- |
| Recalculation | Explain how changing muscle shares, tension or bodyweight percentage affects past Progress. A merge also combines the histories available for review. Each Exercise keeps its own source sets for automatic prefill. No full comparison of historical reports is needed. |
| Missing details | Switching to Reps or enabling unilateral tracking can leave older sets without reps or side. Show how many. Leave those values unknown. Enabling bodyweight tracking preserves previously recorded ordinary weights. |
| Permanent loss | Switching to Time removes recorded rep counts. Disabling unilateral tracking removes side values. Turning off bodyweight tracking [converts structured loads](../specs/2026-12-28-configure-bodyweight-exercises.md#turning-off-bodyweight-tracking) to ordinary weights and removes the original inputs. Each removal or conversion requires explicit confirmation. |

Show a warning only for data actually affected. For example, "Repetition counts will be removed from 124 sets" disappears if I change the draft back to Reps. Expand a consequence to inspect affected sets and values grouped by Session. Offer a read-only full list with search and date filtering for longer histories. Returning keeps the draft intact.

Before applying a destructive change, summarize the counts, what will disappear and what will survive. Use a clearly labeled red action such as "Save and remove data" or "Merge and remove data" and offer Cancel. Only remove the confirmed fields. Never silently hide incompatible values in storage. Preserve measured durations and all unaffected fields.

## Active work and recovery

- Block a change while a set is running under any affected name. Explain which set and offer **Go to set**. Never stop a timer automatically.
- If another affected editor has unsaved changes, let the lifter return there to save or discard them first. Refresh clean affected editors after a successful write. Leave unrelated work and elapsed rest alone.
- Recheck these conditions and the preview just before applying. A changed profile or stale preview cannot authorize a write.
- Before merging or making a destructive edit, offer **Create backup** with all affected collections preselected in the [existing export flow](../specs/2026-12-28-back-up-profile-preferences.md). Return to review with the draft intact. Backup is optional. Explain that there is no undo for removed data or a merge and that restoring a backup replaces selected collections, potentially losing later changes.

## Acceptance

- Remove muscle assignments only. Reopen Progress and verify that recorded sets still count by exercise while the affected muscle totals change. No measured fields should be removed.
- Remove the settings for a unilateral, bodyweight Movement. Review affected sides and loads. Cancel and check that the inputs survive. Confirm from a fresh preview and verify the converted weights, missing sides and unchanged timestamps.
- Enable unilateral tracking for previously bilateral work. Check the count of missing sides and verify that no side was guessed.
- Try the same destructive change as an ordinary edit and a merge. Inspect individual records, reverse the draft choice, then confirm a change with affected records. Check that the preview predicted the exact fields removed or converted and preserved unrelated measurements.
- Check a running set, an affected draft and an unrelated workout. Return from backup without losing edits. Verify that neither completing nor canceling export applies the proposed change.
- Fail or interrupt a write. Recover the entire original state or the confirmed result together. Never leave records and settings out of sync.

## Implementation

## Prepare the change

Route Save and Remove configuration through one review. The current editor can delete a definition directly. Treat deletion as a change to effective defaults for every occurrence before removing the stored key.

1. Build the [consequence preview](#consequences-for-recorded-data) in the [existing editor](../../../src/app/exercise-data-editor/exercise-data-editor.tsx) first. Use a single calculation for the preview and the eventual write. Compare the proposed settings against the actual records for each exact title. Keep the TanStack Form draft separate from stored values and validate with Zod on Save.
2. Identify affected occurrences by collection, workout, exercise and set IDs. Count the specific fields that would change, including zero reps and Template side values. Separate missing details from values to remove. Preserve recorded times, ordinary weights, personal notes, IDs and order. Never infer sides or reps. Explain the effect on [set suggestions](../../../src/app/workouts/set-editor/set-prefill.ts) and [workload reports](../../../src/app/progress/report/workload.ts).
3. Extend the [existing conversion preview](../../../src/store/convert-loads.ts). For each structured load, use the original title's saved bodyweight rate before replacing any settings. Preserve the warning for negative results. Changing the percentage while retaining bodyweight tracking updates calculations only. Remove redundant fields only after confirmation.
4. Recompute the summary as the draft changes. Hide zero-impact warnings. Use the same affected IDs for counts, expandable examples and a searchable, date-filterable read-only view grouped by Session. Keep the draft mounted while inspecting records.

## Protect the write

1. Check [running sets](../specs/2026-12-27-focus-set-timer.md) even after leaving the timer. Offer a route to the affected set. Check for other [dirty editors](../../../src/shared/hooks/use-editor-draft.ts) under any affected title across tabs. Let their owners save or discard explicitly. Never interrupt rest or block unrelated work.
2. Offer [optional backup](#active-work-and-recovery) from the confirmation using [collection selection](../../../src/app/impex/backup-selection.tsx) with the affected collections preselected. Keep the draft on return, cancellation or export failure. Returning from export never confirms an edit. Summarize actual losses and retained values before a destructive write.
3. Recheck the profile, input records, running sets and drafts immediately before applying. If the preview is stale, require a fresh review. Use [staged replacement and recovery](../../../src/store/store-files.ts) for all affected collections. Publish together on success, then refresh clean editors with the resulting title and settings.

## Verification

- Cover ordinary edits, removal and a newly configured name with existing history. Check zero, absent and present fields separately. Ensure only confirmed values are removed. A change to tension alone leaves the recorded data intact.
- Compare the affected list and summary on a long history. Filter by date and search, return with the draft intact, then reverse the draft change and check the counts again.
- In separate edits, convert bodyweight-only sets at 80 kg with original rates of 50% and 100%. Expect 40 kg and 80 kg respectively after confirmed conversion. Verify that Cancel preserves both inputs and that a rate edit alone leaves both measurements intact.
- Exercise a running set under the affected name, an unsaved draft in another tab, an unchanged editor, an unrelated timer and an active rest interval. Change a record while the preview is open. Verify a stale confirmation cannot write.
- Check backup preselection and return after export, cancellation and failure. Verify that skipping backup still requires confirmation and restoring the selected collections on disposable data restores the original records and settings.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check both languages, large text, themes and screen reader labels for the preview and confirmation. Capture before and after with the same records. Record iOS results when available.

[Workout implementation order](../README.md#workout-implementation-order)
