# Track bodyweight loads

I want to record how much of my own weight I move and what I add or take off. I want those numbers to survive a backup and restore.

## Direction

- Keep regular weight entry for ordinary lifts. A completed bodyweight set records body weight in kg and one of Bodyweight only, Weighted or Assisted. The latter two carry a positive amount in kg. Calculate effective load from those inputs.
- Keep the percentage in Exercise Data for the exact exercise title and profile. While a set uses bodyweight inputs, derive its effective load from current Exercise Data without storing the percentage or result on the set.
- Apply the percentage only to body weight. Count the full external resistance or assistance before applying any muscle shares. Round only for display.
- [Turning off bodyweight tracking](../2026-12-28-configure-bodyweight-exercises/README.md#turning-off-bodyweight-tracking) converts the affected entries to ordinary Weight after confirmation. Each converted entry has one weight and no bodyweight inputs.
- Keep the old single weight identifiable. A file upgrade must preserve what was logged. [Reconstructing history](../2026-12-28-reconstruct-bodyweight-history/README.md) requires separate evidence and review.

## Acceptance direction

| Body weight | Share used | Adjustment | Effective load |
| --- | --- | --- | --- |
| 80 kg | 100% | Bodyweight only | 80 kg |
| 80 kg | 100% | 15 kg resistance | 95 kg |
| 80 kg | 100% | 25 kg assistance | 55 kg |
| 80 kg | 65% | 10 kg resistance | 62 kg |
| 80 kg | 65% | 10 kg assistance | 42 kg |

- Changing the percentage from 65% to 70% changes the calculated load for 80 kg plus 10 kg from 62 kg to 66 kg. The recorded 80 kg and 10 kg stay unchanged. Editing muscle shares changes only the credit per muscle.
- Restoring Sessions before Exercise Data never triggers conversion. Preserve the inputs and leave the calculated load unavailable until the matching percentage is available. Continue to show recorded reps and duration.
- Sessions and Exercise Data round-trip separately through local storage and ImpEx. Versions 0, 1 and 2 of those collections remain readable. [Templates](../2026-12-28-plan-bodyweight-sets/README.md) only require support for the new structure. Upgrading or importing a collection never guesses another collection's values.
- Preserve Session IDs, exercise and set IDs, dates, sides, effort, comments, planned status, signed values, zero, nulls and missing fields. An unsupported or invalid file cannot replace the current collection.

[Implementation plan](plan/implementation.md) | [Bodyweight stories](../../README.md#bodyweight-training)
