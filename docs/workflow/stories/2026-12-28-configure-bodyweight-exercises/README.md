# Configure bodyweight exercises

I want to see the bodyweight percentage only for exercises that use it. Cable fly should stay simple.

## Direction

- In the [single Exercise Data editor](../../specs/2026-12-27-redesign-exercise-data.md), place "Bodyweight exercise" beside the existing exercise properties. Leave it unchecked for new exercises. Reveal "Body weight used (%)" when checked and default it to 100% on first enable.
- Keep this independent of Reps or Time, Unilateral, tension and muscle distribution. Whether I add weight or use assistance can change every set.
- A saved numeric legacy rate signals the previous exercise setting, including an explicit 100%. Preserve blank, null and unusual legacy values on unrelated saves. The setting alone cannot establish how someone entered old sets.

## Turning off bodyweight tracking

- Unchecking the box changes only the draft. On Save, find affected Session entries for this profile and exact exercise title. Use the last saved percentage to preview the conversion. Changing a percentage while tracking stays enabled only recalculates reports.
- Before replacing any inputs, name the exercise, show the affected counts and an example, and warn that the separate body weights and adjustments will be lost. Offer "Cancel" and "Convert to weight". Closing the prompt cancels. Turning tracking back on cannot reconstruct the inputs.
- In the preview, identify any [sets excluded from weight statistics](../2026-12-28-report-bodyweight-progress/README.md#review-excluded-sets) so the user can inspect and correct them before the original calculation is lost. Explain that ordinary signed weights use the existing reporting rules.
- On confirmation, replace each structured load with its full-precision [effective load](../2026-12-28-track-bodyweight-loads/README.md) in Weight. Remove the body weight, adjustment kind and amount. Clear the exercise's bodyweight setting. Preserve muscle distribution and all unrelated fields. Leave existing single weights intact.
- Never infer a missing measurement or discard an unresolved adjustment. Identify incomplete recorded entries before conversion and keep the original data and setting intact until they can be handled together. [Templates](../2026-12-28-plan-bodyweight-sets/README.md) and empty pending sets have no load to convert. Importing a collection or opening an editor cannot authorize conversion.

## Acceptance direction

- Cable fly opens with no percentage field. Pull-ups can use 100% and push-ups 65%. A timed hang can also be a bodyweight exercise.
- Off and on in a draft restores the previous input. A hidden field cannot block saving an ordinary exercise or keep a hidden multiplier active on new ordinary sets.
- Save and reopen preserve the choice for the exact title and profile. Cancel and a failed save leave stored data intact. Explain the agreed impact on history before saving any change that recalculates prior results.
- At 80 kg and 65%, confirmed conversion saves 52 kg unassisted, 62 kg with 10 kg added and 42 kg with 10 kg assistance. A 50% muscle share still credits half the workload. The stored weights remain 52, 62 and 42 kg.

[Implementation plan](plan/implementation.md) | [Bodyweight stories](../../README.md#bodyweight-training)
