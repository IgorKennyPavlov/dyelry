# Track tension time

Hangs need a duration in place of a rep count. Rep-based exercises also benefit from an estimate of actual time under tension because the timer can include moments of reduced tension, such as resting at the top of a squat.

## Direction

- Add **Track by** with **Reps** and **Time** in Exercise Data. A timed set shows duration in the set editor and exercise history in place of reps. Rep-based exercises can still use the session timer.
- Require an exercise-level **Tension time (%)** estimate. Rep-based exercises default to 75% and timed exercises default to 100%. The percentage is editable and can account for pauses and positions where the target muscles unload.
- Show sets, estimated tension time, and estimated load exposure in Last week stats. Use the same time and load formulas for rep-based and timed exercises. Keep reporting rep-based lifting volume in kg·reps.
- Calculate Last week stats from logged sets and the current Exercise Data. Edits to an exercise apply to sets already logged in the reporting window.

In the exercise dataset cleanup, defer the assignment for `Вис на перекладине` until Time mode is available. Use its logged holds to verify the timed forearm assignment.

## Acceptance direction

- A relaxed dead hang can be logged and reopened as a timed, bilateral set with 100% forearm credit and the full logged body weight. Existing hang timestamps supply an estimate for past holds, including records that used one placeholder rep.
- A template with a timed exercise can save and copy its planned sets and load to a Session. The Session timer records the actual duration when each set is performed.
- Existing Exercise Data and imported older backups receive the default for each exercise’s tracking mode wherever the percentage is missing. Entries without a mode use Reps and receive 75%.
- A 45-second squat at 100 kg, with a custom 60% tension setting and 85% quad credit, contributes 22.95 seconds and 2,295 kg·s to the quads. A 30-second hang at 97 kg, with 100% tension and forearm credit, contributes 30 seconds and 2,910 kg·s to the forearms. Both examples use a 100% body-weight rate.

Use the existing timer timestamps for this story. [Voice control and the Stop timestamp correction](../2026-12-07-control-set-timer-by-voice/README.md) can be delivered independently.

[Implementation plan](plan/implementation.md)
