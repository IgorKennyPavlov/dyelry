# Reconstruct bodyweight history

I want to review every ambiguous bodyweight set so I can compare my earlier workouts with new ones in Progress.

## Direction

- Reconstruct history once, locally, outside the app. The [file upgrade](../2026-12-28-track-bodyweight-loads/README.md) and logging new workouts must work independently of this review.
- Use the cleaned Sessions and Exercise Data as the baseline. The inventory can start without a phone export. Consult the original exports for evidence and keep earlier cleanup decisions intact. Identify the recording convention for each exercise and period in a read-only preview.
- For each candidate, show the original fields, proposed interpretation, supporting evidence and effect on Progress. Apply a confirmed recording convention only to its agreed exercise and period. Review exceptions individually with the user.
- If records alone cannot settle a case, ask the user to recall the inputs or supply an estimate. Record how each decision was reached in the private review notes. Keep the original value there alongside any estimate. The workout format stays the same for reconstructed and new sets.
- Rehearse accepted corrections on a separate copy. Preserve the cleaned files and original exports. Before any later live import, check for new workouts or edits since cleanup and reconcile them first. Replacing live data requires a separate decision.

## Acceptance direction

- An old value of 90 kg could mean 90 kg unassisted, 80 kg plus 10 kg, or 100 kg minus 10 kg. The value alone cannot settle it. A title, rate, negative sign or nearby weigh-in alone is also insufficient.
- Every candidate has a decision before the reconstructed history is ready. Pending decisions stay in the review until resolved. Repeated titles, duplicate IDs, changed names and unmatched records cannot cause a silent merge. Templates are outside the history review.
- The reviewer can see counts and before/after load, volume and exposure differences and verify that only approved fields differ. Distinguish documented inputs, recollections and user-approved estimates in the review. Never fill gaps automatically or change recorded timestamps.
- Repeating the same conversion makes no additional changes. The original remains recoverable after a canceled or failed rehearsal. No personal backups or private workout rows enter Git or test fixtures.

[Implementation plan](plan/implementation.md) | [Bodyweight stories](../../README.md#bodyweight-training)
