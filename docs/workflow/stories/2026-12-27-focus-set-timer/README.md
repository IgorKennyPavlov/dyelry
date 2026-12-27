# Focus the screen on the set timer

A mistimed set is hard to reconstruct. I need to see the clock from a distance and be able to finish deliberately, even with shaky hands.

## Direction

- Use the full screen for the idle and running timer at every width. Show the exercise, set identity, large elapsed digits and one unmistakable Start or Stop action. Keep the action clear of Android controls.
- Keep Start immediate and Stop guarded. Canceling Stop continues the same interval. Back leaves a running set resumable. Do not put editable fields, tabs, a second pane or exercise navigation beside the clock.
- Keep the manual timing contract on main. Voice controls and changing the Stop timestamp are separate work.

## Acceptance direction

- Start records one start. Reopening a running set shows elapsed time from that start. A rapid double tap cannot confirm Stop or create a second set.
- Only a successful finish opens the same set's details. A failed write leaves the user able to retry. Cancel and Back never invent an end or lose a recorded start.

Builds on [Navigate exercises and sets in a workout](../../tasks/2026-12-27-navigate-workout-details.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
