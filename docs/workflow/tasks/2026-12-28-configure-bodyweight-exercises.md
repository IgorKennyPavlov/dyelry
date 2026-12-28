# Configure bodyweight exercises

I want to see the bodyweight percentage only for exercises that use it. Cable fly should stay simple.

## Direction

- In the [single Exercise Data editor](../specs/2026-12-27-redesign-exercise-data.md), place "Bodyweight exercise" beside the existing exercise properties. Leave it unchecked for new exercises. Reveal "Body weight used (%)" when checked and default it to 100% on first enable.
- Keep this independent of Reps or Time, Unilateral, tension and muscle distribution. Whether I add weight or use assistance can change every set.
- A saved numeric legacy rate signals the previous exercise setting, including an explicit 100%. Preserve blank, null and unusual legacy values on unrelated saves. The setting alone cannot establish how someone entered old sets.

## Turning off bodyweight tracking

- Unchecking the box changes only the draft. On Save, find affected Session entries for this profile and exact exercise title. Use the last saved percentage to preview the conversion. Changing a percentage while tracking stays enabled only recalculates reports.
- Before replacing any inputs, name the exercise, show the affected counts and an example, and warn that the separate body weights and adjustments will be lost. Offer "Cancel" and "Convert to weight". Closing the prompt cancels. Turning tracking back on cannot reconstruct the inputs.
- In the preview, identify any [sets excluded from weight statistics](2026-12-28-report-bodyweight-progress.md#review-excluded-sets) so the user can inspect and correct them before the original calculation is lost. Explain that ordinary signed weights use the existing reporting rules.
- On confirmation, replace each structured load with its full-precision [effective load](../tasks/2026-12-28-track-bodyweight-loads.md) in Weight. Remove the body weight, adjustment kind and amount. Clear the exercise's bodyweight setting. Preserve muscle distribution and all unrelated fields. Leave existing single weights intact.
- Never infer a missing measurement or discard an unresolved adjustment. Identify incomplete recorded entries before conversion and keep the original data and setting intact until they can be handled together. [Templates](2026-12-28-plan-bodyweight-sets.md) and empty pending sets have no load to convert. Importing a collection or opening an editor cannot authorize conversion.

## Acceptance direction

- Cable fly opens with no percentage field. Pull-ups can use 100% and push-ups 65%. A timed hang can also be a bodyweight exercise.
- Off and on in a draft restores the previous input. A hidden field cannot block saving an ordinary exercise or keep a hidden multiplier active on new ordinary sets.
- Save and reopen preserve the choice for the exact title and profile. Cancel and a failed save leave stored data intact. Explain the agreed impact on history before saving any change that recalculates prior results.
- At 80 kg and 65%, confirmed conversion saves 52 kg unassisted, 62 kg with 10 kg added and 42 kg with 10 kg assistance. A 50% muscle share still credits half the workload. The stored weights remain 52, 62 and 42 kg.

## Implementation

1. Use the [load contract](../tasks/2026-12-28-track-bodyweight-loads.md) to initialize the checkbox in the [editor](../../../src/features/exercise-data/exercise-data-editor.tsx). Use the existing TanStack Form controls and validate enabled input at Save in the [schemas](../../../src/global/schemas.ts).
2. Handle decimal commas and points. Recommend a positive percentage up to 100 for new entries. Preserve older out-of-range data until the user edits that setting. Express the off state unambiguously without maintaining two sources of truth.
3. Localize the checkbox, field, validation and historical impact in English and Russian. Keep Library and Progress shortcuts routing to this editor.
4. Preview the affected records using the shared load calculation. Before writing, recheck the active profile, exact title, saved percentage and affected records. If anything changed, refresh the preview and require fresh confirmation.
5. The [workout store](../../../src/store/persistent-store/create-workout-store.ts) writes one collection at a time. Coordinate the confirmed changes across Sessions and Exercise Data so a failure or restart cannot expose a partial conversion. Validate the replacements before writing and recover a consistent state before opening the profile. Leave Templates untouched.

## Verification

- Cover absent, null, zero, fractional, 100 and out-of-range legacy rates. Check hidden input, a cleared enabled field, repeated toggles and a save of unrelated fields.
- Test cancellation, stale previews, fractional loads, missing inputs, unchanged legacy weights, repeated exercise titles, other profiles and re-enabling tracking. Compare effective loads, volume and exposure before and after conversion with muscle shares unchanged.
- Simulate a failure or interruption at each file replacement. Reopen the profile and verify all collections agree. Round-trip converted records through ImpEx and verify that the removed inputs cannot reappear through prefill.
- On Android, verify the three examples, timed and unilateral combinations, failed writes and reopening from both entry points. Compare existing Session and Template records before and after.
