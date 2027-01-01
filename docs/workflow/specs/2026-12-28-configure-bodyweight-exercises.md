# Configure bodyweight exercises

The shared [Exercise Data editor](../../../src/app/exercise-data-editor/exercise-data-editor-screen.tsx) shows a Bodyweight exercise checkbox. New exercises start unchecked. Enabling reveals the percentage used and defaults to 100%. A saved numeric rate enables the checkbox. New percentages must be greater than zero and at most 100. Draft toggles preserve the entered rate. Editing a rate recalculates reports without modifying the measurements.

## Turning off bodyweight tracking

On Save, [preview conversion](../../../src/store/convert-loads.ts) for the active profile and exact title using the last saved percentage. The [review](2026-12-31-protect-movement-settings.md) identifies affected workouts and the permanent loss of body weight and adjustments. Expand a consequence for individual sets. It lists negative results that would count as signed ordinary weights. Cancel keeps the records intact. Re-enabling bodyweight tracking leaves the converted kg unchanged and cannot restore individual inputs.

Confirmation checks that the profile and both stores still match the preview. Convert only structured loads to single full-precision weights. Preserve other fields and clear the rate. [Staged writes and recovery](../../../src/store/store-files.ts) protect both files together. Reading a backup or opening an editor never authorizes a conversion.

## Verification

[Storage tests](../../../tests/integration/workout-migration.test.ts) exercise stale confirmations, negative previews, export, interrupted file replacement and recovery. Android checks cancel, confirm and restart with synthetic data. Storage faults were simulated.
