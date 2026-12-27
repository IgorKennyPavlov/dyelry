# Track bodyweight loads

I want to record how much of my own weight I move and what I add or take off. I want those numbers to survive a backup and restore.

## Direction

- Keep regular weight entry for ordinary lifts. A completed bodyweight set records body weight in kg and one of Bodyweight only, Weighted or Assisted. The latter two carry a positive amount in kg. Calculate effective load from those inputs.
- Apply the exercise percentage only to body weight. Count the full external resistance or assistance before applying any muscle shares. Round only for display.
- Keep the old single weight identifiable. A file upgrade must preserve what was logged. [Reconstructing history](../2026-12-28-reconstruct-bodyweight-history/README.md) requires separate evidence and review.

## Acceptance direction

| Body weight | Share used | Adjustment | Effective load |
| --- | --- | --- | --- |
| 80 kg | 100% | Bodyweight only | 80 kg |
| 80 kg | 100% | 15 kg resistance | 95 kg |
| 80 kg | 100% | 25 kg assistance | 55 kg |
| 80 kg | 65% | 10 kg resistance | 62 kg |
| 80 kg | 65% | 10 kg assistance | 42 kg |

- Sessions, Templates and Exercise Data round-trip separately through local storage and ImpEx. Versions 0, 1 and 2 remain readable. Upgrading or importing a collection never guesses another collection's values.
- Preserve IDs, dates, sides, effort, comments, planned status, signed values, zero, nulls and missing fields. An unsupported or invalid file cannot replace the current collection.

[Implementation plan](plan/implementation.md) | [Open questions](questions.md) | [Bodyweight stories](../../README.md#bodyweight-training)
