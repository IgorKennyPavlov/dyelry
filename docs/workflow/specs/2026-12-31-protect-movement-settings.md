# Protect changes to Movement settings

## Consequences for recorded data

The [impact calculation](../../../src/shared/movement-impact.ts) runs against the current profile's records for each affected exact title. The editor refreshes the preview while settings change. Reverting an edit clears its consequences.

| Change | Effect |
| --- | --- |
| Muscle shares, tension or bodyweight percentage | Historical reports recalculate. Recorded weights stay intact. Removing assignments ends the contribution to those muscle totals. |
| Switch to Reps or enable unilateral tracking | Missing reps or sides remain unknown. |
| Enable bodyweight | Recorded ordinary weights keep their values. |
| Switch to Time | Remove actual rep counts, including zero. |
| Disable unilateral tracking | Remove stored side values where present. |
| Disable bodyweight | Use the original percentage for each title. Add resistance or subtract assistance at full value. Replace the structured measurements with one weight. |

The [affected set list](../../../src/app/exercise-data-editor/impact-list.tsx) groups results by workout. Expand a consequence to inspect the original values. Search by text or filter the displayed date. Times, notes, prescriptions and unaffected measurements survive the edit.

## Implementation

[Change review](../../../src/app/exercise-data-editor/change-review.tsx) shows the counts and offers backup and cancellation. A red action confirms field removal or conversion. During [Program import](2026-12-28-share-training-programs.md#exercise-data-and-conflicts) the same calculation and affected rows appear beside the choice. Destructive import requires another confirmation. A backup can replace selected collections, including subsequent changes.

## Protect the write

[Preview and confirmation](../../../src/store/convert-loads.ts) keep the original profile and store snapshots. A running affected set, another affected [dirty editor](../../../src/store/movement-drafts.ts), an unavailable conversion or changed records block the write. The editor can return to the running set. It never stops it automatically.

The confirmation prepares only changed files, replaces them in [one transaction](../../../src/store/store-files.ts) and then publishes the new in-memory values. An interrupted transaction recovers together. Cancel leaves the originals untouched.

## Verification

[Impact tests](../../../tests/unit/shared/movement-impact.test.ts) cover combined loss, missing fields, separate bodyweight rates and active sets. [Storage tests](../../../tests/integration/workout-migration.test.ts) exercise interruption and retry. Fold7 scenarios include cancellation, opening backup and converting 80 kg at 65% to 52 kg on a disposable profile.

[Workout implementation order](../README.md#workout-implementation-order)
