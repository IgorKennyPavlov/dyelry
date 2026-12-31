# Protect changes to Movement settings

## Prepare the change

Route Save and Remove configuration through one review. The current editor can delete a definition directly. Treat deletion as a change to effective defaults for every occurrence before removing the stored key.

1. Build the [consequence preview](../README.md#consequences-for-recorded-data) in the [existing editor](../../../../../src/app/exercise-data-editor/exercise-data-editor.tsx) first. Use a single calculation for the preview and the eventual write. Compare the proposed settings against the actual records for each exact title. Keep the TanStack Form draft separate from stored values and validate with Zod on Save.
2. Identify affected occurrences by collection, workout, exercise and set IDs. Count the specific fields that would change, including zero reps and Template side values. Separate missing details from values to remove. Preserve recorded times, ordinary weights, personal notes, IDs and order. Never infer sides or reps. Explain the effect on [set suggestions](../../../../../src/app/workouts/set-editor/set-prefill.ts) and [workload reports](../../../../../src/app/progress/report/workload.ts).
3. Extend the [existing conversion preview](../../../../../src/store/convert-loads.ts). For each structured load, use the original title's saved bodyweight rate before replacing any settings. Preserve the warning for negative results. Changing the percentage while retaining bodyweight tracking updates calculations only. Remove redundant fields only after confirmation.
4. Recompute the summary as the draft changes. Hide zero-impact warnings. Use the same affected IDs for counts, expandable examples and a searchable, date-filterable read-only view grouped by Session. Keep the draft mounted while inspecting records.

## Protect the write

1. Check [running sets](../../../specs/2026-12-27-focus-set-timer.md) even after leaving the timer. Offer a route to the affected set. Check for other [dirty editors](../../../../../src/shared/hooks/use-editor-draft.ts) under any affected title across tabs. Let their owners save or discard explicitly. Never interrupt rest or block unrelated work.
2. Offer [optional backup](../README.md#active-work-and-recovery) from the confirmation using [collection selection](../../../../../src/app/impex/backup-selection.tsx) with the affected collections preselected. Keep the draft on return, cancellation or export failure. Returning from export never confirms an edit. Summarize actual losses and retained values before a destructive write.
3. Recheck the profile, input records, running sets and drafts immediately before applying. If the preview is stale, require a fresh review. Use [staged replacement and recovery](../../../../../src/store/store-files.ts) for all affected collections. Publish together on success, then refresh clean editors with the resulting title and settings.

## Verification

- Cover ordinary edits, removal and a newly configured name with existing history. Check zero, absent and present fields separately. Ensure only confirmed values are removed. A change to tension alone leaves the recorded data intact.
- Compare the affected list and summary on a long history. Filter by date and search, return with the draft intact, then reverse the draft change and check the counts again.
- In separate edits, convert bodyweight-only sets at 80 kg with original rates of 50% and 100%. Expect 40 kg and 80 kg respectively after confirmed conversion. Verify that Cancel preserves both inputs and that a rate edit alone leaves both measurements intact.
- Exercise a running set under the affected name, an unsaved draft in another tab, an unchanged editor, an unrelated timer and an active rest interval. Change a record while the preview is open. Verify a stale confirmation cannot write.
- Check backup preselection and return after export, cancellation and failure. Verify that skipping backup still requires confirmation and restoring the selected collections on disposable data restores the original records and settings.
- Run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../../../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Check both languages, large text, themes and screen reader labels for the preview and confirmation. Capture before and after with the same records. Record iOS results when available.

[Story](../README.md) | [Active stories](../../../README.md#active-stories)
