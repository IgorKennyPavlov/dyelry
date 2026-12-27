# Reconstruct bodyweight history

I want to recover the meaning of past bodyweight sets where the evidence allows it and keep the rest of my training history trustworthy.

## Direction

- Treat reconstruction as a separate review. The [file upgrade](../2026-12-28-track-bodyweight-loads/README.md) must work even if I never reconstruct a single set. A checkbox, an import or a first launch cannot authorize historical corrections.
- Start with an inventory and a read-only preview. Compare the preserved originals and cleaned data when available for an approved review. Identify the recording convention for each exercise and period. Keep differences from earlier cleanup separate from bodyweight corrections.
- For each candidate, show the original fields, proposed interpretation, supporting evidence, unresolved inputs and effect on Progress. Group repeated conventions for review, with exceptions per set. Leave uncertain entries unchanged.
- Rehearse accepted corrections on a copy. Keep an untouched source and a way back. A decision to apply changes to real history is separate from this story's rehearsal.

## Acceptance direction

- An old value of 90 kg could mean 90 kg unassisted, 80 kg plus 10 kg, or 100 kg minus 10 kg. The value alone cannot settle it. A title, rate, negative sign or nearby weigh-in alone is also insufficient.
- Every record is accounted for as unchanged, supported for review, unresolved or conflicting. Repeated titles, duplicate IDs, changed names and unmatched records cannot cause a silent merge. Templates remain plans.
- A reviewer can see the counts and before/after load, volume and exposure differences, select or reject proposed changes, and verify that only approved fields differ. No invented weigh-ins, adjustments, percentages or timestamps.
- Repeating the same conversion makes no additional changes. The original remains recoverable after a canceled or failed rehearsal. No personal backups or private workout rows enter Git or test fixtures.

[Implementation plan](plan/implementation.md) | [Open questions](questions.md) | [Bodyweight stories](../../README.md#bodyweight-training)
