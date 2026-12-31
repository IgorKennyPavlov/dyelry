# Record drop sets

When I reduce the weight and continue the same exercise, I want to get straight back to lifting. Afterwards I want to see the weight and reps I actually managed at each stage.

## What gets in the way

I can log each stage as a separate set today. That means stopping the [timer](../../specs/2026-12-27-focus-set-timer.md), confirming, entering [set details](../../specs/2026-12-27-redesign-set-entry.md), saving and starting again while I'm trying to change the weight. A single comment is quicker but loses the structured results.

## Example to explore

After three ordinary sets I finish bench press with a prepared drop set. I reduce the weight twice.

| Stage | Weight | Reps |
| --- | --- | --- |
| 1 | 80 kg | 8 |
| 2 | 60 kg | 6 |
| 3 | 40 kg | 10 |

Use the [Template sequence](../2026-12-31-compose-workouts-from-templates/README.md#timing-and-history) to prepare three ordinary sets as one drop set. Stop each stage, change the weight during rest and start the next stage explicitly. Enter the actual results together after the last Stop. The usual confirmation preference applies. A single timed interval cannot supply three measured durations.

Show one expandable drop set after the three ordinary sets in history. Keep the individual times and results inside it. Progress and weekly targets count all six performed sets using the usual rules. [Supersets](../2026-12-31-alternate-exercises-in-supersets/README.md) can reuse the sequence across Exercises.

## Acceptance direction

- Log all three stages with Start and Stop for each and no typing between drops. Verify that the time changing weights is rest.
- Reopen the Session and recover the three loads and rep counts in order. The three drop stages alone total 24 reps and 1,400 kg-reps. Count each contribution once.
- Preserve measured times when correcting a weight or rep count. Never invent timestamps for unmarked drops.
- Allow an early finish without recording unperformed stages. Preserve the ordinary set flow for someone who never uses drop sets.

[Open questions](questions.md) | [Preliminary implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
