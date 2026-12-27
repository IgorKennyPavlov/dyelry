# Configure bodyweight exercises

I want to see the bodyweight percentage only for exercises that use it. Cable fly should stay simple.

## Direction

- In the [single Exercise Data editor](../../specs/2026-12-27-redesign-exercise-data.md), place "Bodyweight exercise" beside the existing exercise properties. Leave it unchecked for new exercises. Reveal "Body weight used (%)" when checked and default it to 100% on first enable.
- Keep this independent of Reps or Time, Unilateral, tension and muscle distribution. Whether I add weight or use assistance can change every set.
- A saved numeric legacy rate signals the previous exercise setting, including an explicit 100%. Preserve blank, null and unusual legacy values on unrelated saves. The setting alone cannot establish how someone entered old sets.

## Acceptance direction

- Cable fly opens with no percentage field. Pull-ups can use 100% and push-ups 65%. A timed hang can also be a bodyweight exercise.
- Off and on in a draft restores the previous input. A hidden field cannot block saving an ordinary exercise or keep a hidden multiplier active on new ordinary sets.
- Save and reopen preserve the choice for the exact title and profile. Cancel and a failed save leave stored data intact. Explain the agreed impact on history before saving any change that recalculates prior results.

[Implementation plan](plan/implementation.md) | [Bodyweight stories](../../README.md#bodyweight-training)
