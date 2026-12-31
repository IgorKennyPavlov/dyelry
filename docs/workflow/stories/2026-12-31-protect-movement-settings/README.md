# Protect changes to Movement settings

I can change how I track a Movement or remove its settings. Before I save, I want to know which results will change, which details will disappear and what I can recover.

Start in the [Movement editor](../../tasks/2026-12-31-introduce-movements.md#removing-a-saved-movement). The same review applies to a [merge](../2026-12-31-rename-and-merge-exercises/README.md) and to [Program import](../2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) when settings change. Removing a configuration means reviewing the return to Reps, bilateral tracking, ordinary weight and no muscle assignments. Removing a name-only save has no effect on recorded fields.

## Consequences for recorded data

The resulting settings apply retroactively. Allow changes between tracking configurations. As the draft changes, recalculate the consequences for the actual records under every affected title. Distinguish three kinds of effect.

| Effect | What to show and apply |
| --- | --- |
| Recalculation | Explain how changing muscle shares, tension or bodyweight percentage affects past Progress. A merge also combines the histories available for review. Each Exercise keeps its own source sets for automatic prefill. No full comparison of historical reports is needed. |
| Missing details | Switching to Reps or enabling unilateral tracking can leave older sets without reps or side. Show how many. Leave those values unknown. Enabling bodyweight tracking preserves previously recorded ordinary weights. |
| Permanent loss | Switching to Time removes recorded rep counts. Disabling unilateral tracking removes side values. Turning off bodyweight tracking [converts structured loads](../../specs/2026-12-28-configure-bodyweight-exercises.md#turning-off-bodyweight-tracking) to ordinary weights and removes the original inputs. Each removal or conversion requires explicit confirmation. |

Show a warning only for data actually affected. For example, "Repetition counts will be removed from 124 sets" disappears if I change the draft back to Reps. Expand a consequence to inspect affected sets and values grouped by Session. Offer a read-only full list with search and date filtering for longer histories. Returning keeps the draft intact.

Before applying a destructive change, summarize the counts, what will disappear and what will survive. Use a clearly labeled red action such as "Save and remove data" or "Merge and remove data" and offer Cancel. Only remove the confirmed fields. Never silently hide incompatible values in storage. Preserve measured durations and all unaffected fields.

## Active work and recovery

- Block a change while a set is running under any affected name. Explain which set and offer **Go to set**. Never stop a timer automatically.
- If another affected editor has unsaved changes, let the lifter return there to save or discard them first. Refresh clean affected editors after a successful write. Leave unrelated work and elapsed rest alone.
- Recheck these conditions and the preview just before applying. A changed profile or stale preview cannot authorize a write.
- Before merging or making a destructive edit, offer **Create backup** with all affected collections preselected in the [existing export flow](../../specs/2026-12-28-back-up-profile-preferences.md). Return to review with the draft intact. Backup is optional. Explain that there is no undo for removed data or a merge and that restoring a backup replaces selected collections, potentially losing later changes.

## Acceptance

- Remove muscle assignments only. Reopen Progress and verify that recorded sets still count by exercise while the affected muscle totals change. No measured fields should be removed.
- Remove the settings for a unilateral, bodyweight Movement. Review affected sides and loads. Cancel and check that the inputs survive. Confirm from a fresh preview and verify the converted weights, missing sides and unchanged timestamps.
- Enable unilateral tracking for previously bilateral work. Check the count of missing sides and verify that no side was guessed.
- Try the same destructive change as an ordinary edit and a merge. Inspect individual records, reverse the draft choice, then confirm a change with affected records. Check that the preview predicted the exact fields removed or converted and preserved unrelated measurements.
- Check a running set, an affected draft and an unrelated workout. Return from backup without losing edits. Verify that neither completing nor canceling export applies the proposed change.
- Fail or interrupt a write. Recover the entire original state or the confirmed result together. Never leave records and settings out of sync.

[Implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
