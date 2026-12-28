# Reconstruct bodyweight history

## Implementation

1. Exercise the old formats with synthetic examples first. For the local review, identify the profile, versions and date ranges of the cleaned Sessions and Exercise Data. Inventory those files read-only. Keep the original exports available for comparison.
2. Match by profile, Session, exercise slot and set identity where stable. Compare date, original and cleaned title, side, reps, comments and timing to check the match. Flag collisions, missing counterparts and conflicting edits. Never join on title or set ID alone.
3. Record the user's known conventions by title and date range. Distinguish body mass alone, combined kg, external kg alone and previously calculated effective kg. For each exception, show the date, exercise, side, set number, recorded kg and relevant notes or nearby measurements. Ask the user to resolve that case. Never infer a weigh-in from a percentage alone.
4. Produce a local dry run with record identity, old value, evidence, proposed inputs, decision and [report differences](../../2026-12-28-report-bodyweight-progress/README.md). Identify recollections and approved estimates in the review notes only. Show the current percentage from Exercise Data in the preview. Include unchanged rows in reconciliation counts and surface effects on future suggestions.
5. Recheck the cleaned baseline before applying approved changes to a separate copy. Stop on stale inputs. Validate using the [workout decoder](../../../../../src/store/persistent-store/workout-json.ts), re-import into a disposable emulator profile and compare Sessions and Exercise Data. Keep the sources, output and decision record outside the repository.
6. Before a separately authorized live replacement, check for additions or edits on the phone. If the data has changed, export the affected collections, reconcile the differences with the reviewed copy and repeat verification before importing.

## Verification

- Cover the ambiguous 90 kg example, a confirmed 80 kg plus 10 kg at 65%, changed conventions, differing cleanup edits, missing data, signed and zero values, reused IDs, side-specific sets, timed holds and already converted rows. The confirmed example yields 62 kg. Applying 65% to the combined 90 kg would have yielded 58.5 kg.
- Reconcile all records and report deltas against the actual legacy paths. Verify IDs, dates, intervals, reps, effort, comments, muscle assignments and unrelated records. Re-run, simulate cancellation, a stale source and a failed write, then restore and compare the original.
- Use synthetic data for Android import, restart, export and rollback checks. Include a workout logged after cleanup and verify it survives reconciliation exactly once. Verify that a pending case stays unchanged until the user decides, an approved estimate remains traceable in the review notes and the final preview has zero unresolved cases.

[Story](../README.md)
