# Alternate exercises in supersets

I want to alternate sets of two exercises without having to find the other exercise in the Session list after every set. I want to see which set I'm about to start, even if I change the order halfway through.

## What works today

I can already log a bench press, a row, another bench press and another row. Each set belongs to its exercise. On a phone I can go back to the Session and open the other exercise. The opportunity is to make that switch easier while keeping the [current workout hierarchy](../../specs/2026-12-27-navigate-workout-details.md).

## Example to explore

Prepare two rounds of bench press and cable row using a [Template sequence](../2026-12-31-compose-workouts-from-templates/README.md). After stopping bench press set 1, I see "Cable row - Set 1". I can switch stations and tap Start without typing. I enter both sets' results during the rest after rows. The next suggestion is "Bench press - Set 2". If the cable station is busy, I can stay on bench press or choose another exercise. A suggestion alone never starts a timer or records a set.

Keep each set under its own Exercise. Show the superset and round in history so I can see which sets went together, including a round containing [drop sets](../2026-12-31-record-drop-sets/README.md). Ordinary warm-ups stay outside the group. Preserve this context after editing or deleting the source Template.

## Rest between sets

There is one rest interval at a time. It begins at the recorded end of a set and ends when any new set actually starts, including a set of a different exercise. Opening another exercise or its idle timer leaves rest running. An early start cancels any pending rest cue. There are no parallel rest timers.

A [program](../2026-12-28-share-training-programs/README.md#rest-between-sets) can prescribe a different rest after each set. If I finish squats at 12:00 with 180 seconds prescribed and start curls at 12:01, the recorded rest is 60 seconds. The squat cue at 12:03 is canceled. The next rest begins when I finish curls.

## Acceptance direction

- Make repeated switches easier than returning to the Session list each time. Keep the next exercise and set identifiable before Start, even on a narrow phone.
- Record two rounds of bench press and rows. Each Exercise retains its own two sets, their timing and results. Progress counts four performed sets, with the usual workload calculations.
- Let the lifter deviate from the suggestion without losing work, fabricating skipped sets or starting a timer. Preserve ordinary single-exercise use.
- Verify the rest example above. Switching screens and a failed Start leave the interval intact. A successful Start ends it once and cancels any outstanding cue.

[Open questions](questions.md) | [Preliminary implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
