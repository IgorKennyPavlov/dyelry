# Record drop sets

When I reduce the weight and continue the same exercise, I want to get straight back to lifting. Afterwards I want to see the weight and reps I actually managed at each stage.

## What gets in the way

I can log each stage as a separate set today. That means stopping the [timer](../../specs/2026-12-27-focus-set-timer.md), confirming, entering [set details](../../specs/2026-12-27-redesign-set-entry.md), saving and starting again while I'm trying to change the weight. A single comment is quicker but loses the structured results.

## Preparing a drop set

In the Template editor, **Add set** remains one tap. Its separate arrow offers **Add drop set**. Add stages using familiar set fields. The shortcut prepares consecutive sets of one Exercise, one history group and an entry point after the last stage. To combine already planned sets, use the [general constructor](../../tasks/2026-12-31-compose-workouts-from-templates.md#three-independent-choices).

## Example

After three ordinary sets I finish bench press with a prepared drop set. I reduce the weight twice.

| Stage | Weight | Reps |
| --- | --- | --- |
| 1 | 80 kg | 8 |
| 2 | 60 kg | 6 |
| 3 | 40 kg | 10 |

After the first three ordinary sets, use **Add drop set** to append the three stages above. The lifter can adjust order, entry points and history groups before training.

Stop each stage, change the weight during rest and start the next stage explicitly. Enter the actual results together after the last Stop. The usual confirmation preference applies. A single timed interval cannot supply three measured durations.

Show one expandable drop set after the three ordinary sets in history. Keep the individual times and results inside it. Progress and weekly targets count all six performed sets using the usual rules. [Supersets](../2026-12-31-alternate-exercises-in-supersets/README.md) can reuse the sequence across Exercises.

## Entering and correcting results

Use the ordinary set editor for one stage at a time. Show the stage number and count, previous and next controls and **Save and next**. Weight, bodyweight adjustment, reps or measured hold duration, side, effort and comment belong to each set. A drop can move from weighted pull-ups to bodyweight alone to assistance. Preserve the lifter's actual inputs independently of the targets.

Resume the prepared sequence and pending details after navigation or restart. Correct or delete a recorded stage with the normal editor and confirmation. Keep surviving times intact. Apply the [group rules](../../tasks/2026-12-31-compose-workouts-from-templates.md#groups-after-removal-or-an-early-finish) when deleting or ending early. A missed boundary gets no special recovery UI. Never split a measured interval into invented stage times.

Use [ordinary prefill](../../specs/2026-12-27-prefill-set-details.md) with no group-specific rule. If the last recorded drop was 40 kg x 10, the next untargeted set in the same Exercise can suggest those values. A new Exercise with the same name starts without those suggestions. Earlier workouts are available through the planned [manual copy action](../../tasks/2026-12-30-copy-set-values-from-history.md).

## Acceptance direction

- Log all three stages with Start and Stop for each and no typing between drops. Verify that the time changing weights is rest.
- Reopen the Session and recover the three loads and rep counts in order. The three drop stages alone total 24 reps and 1,400 kg-reps. Count each contribution once.
- Preserve measured times when correcting a weight or rep count. Never invent timestamps for unmarked drops.
- Use [End sequence](../../tasks/2026-12-31-compose-workouts-from-templates.md#follow-or-end-a-sequence) after stage two. Offer the two pending results and keep stage three as an ordinary planned set. Preserve other sequences and ordinary recording.

[Implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
