# Reconstruct bodyweight history

## Implementation

1. Inventory the old formats with synthetic examples first. For an authorized local review, identify the profile, source versions and date ranges of original and cleaned Sessions, Exercise Data and Templates. Keep inputs immutable. Establish which copy is authoritative before proposing output.
2. Match by profile, Session, exercise slot and set identity where stable. Compare date, original and cleaned title, side, reps, comments and timing to check the match. Flag collisions, missing counterparts and conflicting edits. Never join on title or set ID alone.
3. Record the user's known conventions by title and date range. Distinguish body mass alone, combined kg, external kg alone and previously calculated effective kg. An earlier result can be preserved even when its components cannot be recovered. Do not derive body weight by blindly dividing by a rate.
4. Produce a local dry run with record identity, old value, evidence, proposed components and rate, reason, decision and [report differences](../../2026-12-28-report-bodyweight-progress/README.md). Include no-change rows in reconciliation counts. Surface effects on future suggestions. A reviewed rule must allow explicit exclusions.
5. Recheck the source before applying approved changes to a separate copy. Stop on stale inputs. Validate using the [workout decoder](../../../../../src/store/persistent-store/workout-json.ts), re-import into a disposable profile and compare all three collections. Retain the original and the decision record outside the repository. Keep real replacement behind a separate explicit decision.

## Verification

- Cover the ambiguous 90 kg example, a confirmed 80 kg plus 10 kg at 65%, changed conventions, differing cleanup edits, missing data, signed and zero values, reused IDs, side-specific sets, timed holds and already converted rows. The confirmed example yields 62 kg. Applying 65% to the combined 90 kg would have yielded 58.5 kg.
- Reconcile all records and report deltas against the actual legacy paths. Verify IDs, dates, intervals, reps, effort, comments, muscle assignments and unrelated records. Re-run, simulate cancellation, a stale source and a failed write, then restore and compare the original.
- Use synthetic data for Android import, restart, export and rollback checks. Document any evidence gaps before requesting a decision about real data.

[Story](../README.md) | [Open questions](../questions.md)
