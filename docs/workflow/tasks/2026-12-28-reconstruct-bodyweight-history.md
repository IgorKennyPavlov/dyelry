# Reconstruct bodyweight history

I want to review every ambiguous bodyweight set so I can compare my earlier workouts with new ones in Progress.

## Direction

- Reconstruct history once, locally, outside the app. The [file upgrade](../specs/2026-12-28-track-bodyweight-loads.md) and logging new workouts must work independently of this review.
- Use the cleaned Sessions and Exercise Data as the baseline. The inventory can start without a phone export. Consult the original exports for evidence and keep earlier cleanup decisions intact. Identify the recording convention for each exercise and period in a read-only preview.
- For each candidate, show the original fields, proposed interpretation, supporting evidence and effect on Progress. Apply a confirmed recording convention only to its agreed exercise and period. Review exceptions individually with the user.
- If records alone cannot settle a case, ask the user to recall the inputs or supply an estimate. Record how each decision was reached in the private review notes. Keep the original value there alongside any estimate. The workout format stays the same for reconstructed and new sets.
- Rehearse accepted corrections on a separate copy. Preserve the cleaned files and original exports. Before any later live import, check for new workouts or edits since cleanup and reconcile them first. Replacing live data requires a separate decision.

## Acceptance direction

- An old value of 90 kg could mean 90 kg unassisted, 80 kg plus 10 kg, or 100 kg minus 10 kg. The value alone cannot settle it. A title, rate, negative sign or nearby weigh-in alone is also insufficient.
- Every candidate has a decision before the reconstructed history is ready. Pending decisions stay in the review until resolved. Repeated titles, duplicate IDs, changed names and unmatched records cannot cause a silent merge. Templates are outside the history review.
- The reviewer can see counts and before/after load, volume and exposure differences and verify that only approved fields differ. Distinguish documented inputs, recollections and user-approved estimates in the review. Never fill gaps automatically or change recorded timestamps.
- Repeating the same conversion makes no additional changes. The original remains recoverable after a canceled or failed rehearsal. No personal backups or private workout rows enter Git or test fixtures.

## Implementation

1. Exercise the old formats with synthetic examples first. For the local review, identify the profile, versions and date ranges of the cleaned Sessions and Exercise Data. Inventory those files read-only. Keep the original exports available for comparison.
2. Match by profile, Session, exercise slot and set identity where stable. Compare date, original and cleaned title, side, reps, comments and timing to check the match. Flag collisions, missing counterparts and conflicting edits. Never join on title or set ID alone.
3. Record the user's known conventions by title and date range. Distinguish body mass alone, combined kg, external kg alone and previously calculated effective kg. For each exception, show the date, exercise, side, set number, recorded kg and relevant notes or nearby measurements. Ask the user to resolve that case. Never infer a weigh-in from a percentage alone.
4. Produce a local dry run with record identity, old value, evidence, proposed inputs, decision and [report differences](../specs/2026-12-28-report-bodyweight-progress.md). Identify recollections and approved estimates in the review notes only. Show the current percentage from Exercise Data in the preview. Include unchanged rows in reconciliation counts and surface effects on future suggestions.
5. Recheck the cleaned baseline before applying approved changes to a separate copy. Stop on stale inputs. Validate using the [workout decoder](../../../src/store/persistent-store/workout-json.ts), exercise the same import and export paths with synthetic Sessions and Exercise Data on a disposable emulator. Keep personal rows off the emulator. Keep the sources, output and decision record outside the repository.
6. Before a separately authorized live replacement, check for additions or edits on the phone. If the data has changed, export the affected collections, reconcile the differences with the reviewed copy and repeat verification before importing.

## Verification

- Cover the ambiguous 90 kg example, a confirmed 80 kg plus 10 kg at 65%, changed conventions, differing cleanup edits, missing data, signed and zero values, reused IDs, side-specific sets, timed holds and already converted rows. The confirmed example yields 62 kg. Applying 65% to the combined 90 kg would have yielded 58.5 kg.
- Reconcile all records and report deltas against the actual legacy paths. Verify IDs, dates, intervals, reps, effort, comments, muscle assignments and unrelated records. Re-run, simulate cancellation, a stale source and a failed write, then restore and compare the original.
- Use synthetic data for Android import, restart, export and rollback checks. Include a workout logged after cleanup and verify it survives reconciliation exactly once. Verify that a pending case stays unchanged until the user decides, an approved estimate remains traceable in the review notes and the final preview has zero unresolved cases.

## Review status

The private inventory, source checks, dry run and report comparison are complete for resolved cases. One exercise variant awaits confirmation. Its measurements remain unchanged in the draft. Keep the decision record outside Git. Repeat the checks after resolving the final group and before publishing any import files.
