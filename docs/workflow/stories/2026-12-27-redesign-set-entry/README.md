# Enter and correct set details

After I stop the timer, I want to enter a few numbers quickly. I can correct a weight or effort without another confirmation and still see the time I recorded.

## Direction

- Show the exercise and set number. Keep recorded duration visible for both modes and live rest while completing a fresh set. Use large minus and plus controls with direct numeric entry, visible units and a reachable Save.
- Allow weight and reps for Reps, weight and recorded duration for Time. Show Left / Right only for unilateral movements and require that choice. Keep an optional comment. Templates edit planned values without a live interval.
- Keep five labeled, color-coded effort levels in the picker, selected value and history. Default absent effort to "OK" in the draft, including when correcting an old set. Omit "None" and Clear. Preserve any explicit choice.

## Acceptance direction

- Entering 7,5 or 7.5 kg produces the same load. Incrementing or typing changes only the draft. A saved correction leaves recorded times intact. Confirm deletion and guard unsaved changes.
- Opening and backing out of an unrated set leaves it unrated. Saving a weight correction defaults that effort to "OK". A saved "Hard" stays "Hard" unless changed. No bulk changes to history.

Builds on [Navigate exercises and sets in a workout](../../specs/2026-12-27-navigate-workout-details.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
