# Record drop sets

When I reduce the weight and continue the same exercise, I want to get straight back to lifting. Afterwards I want to see the weight and reps I actually managed at each stage.

## What gets in the way

I can log each stage as a separate set today. That means stopping the [timer](../specs/2026-12-27-focus-set-timer.md), confirming, entering [set details](../specs/2026-12-27-redesign-set-entry.md), saving and starting again while I'm trying to change the weight. A single comment is quicker but loses the structured results.

## Preparing a drop set

In the Template editor, **Add set** remains one tap. Its separate arrow offers **Add drop set**. Add stages using familiar set fields. The shortcut prepares consecutive sets of one Exercise, one history group and an entry point after the last stage. To combine already planned sets, use the [general constructor](2026-12-31-compose-workouts-from-templates.md#three-independent-choices).

## Example

After three ordinary sets I finish bench press with a prepared drop set. I reduce the weight twice.

| Stage | Weight | Reps |
| --- | --- | --- |
| 1 | 80 kg | 8 |
| 2 | 60 kg | 6 |
| 3 | 40 kg | 10 |

After the first three ordinary sets, use **Add drop set** to append the three stages above. The lifter can adjust order, entry points and history groups before training.

Stop each stage, change the weight during rest and start the next stage explicitly. Enter the actual results together after the last Stop. The usual confirmation preference applies. A single timed interval cannot supply three measured durations.

Show one expandable drop set after the three ordinary sets in history. Keep the individual times and results inside it. Progress and weekly targets count all six performed sets using the usual rules. [Supersets](../stories/2026-12-31-alternate-exercises-in-supersets/README.md) can reuse the sequence across Exercises.

## Entering and correcting results

Use the ordinary set editor for one stage at a time. Show the stage number and count, previous and next controls and **Save and next**. Weight, bodyweight adjustment, reps or measured hold duration, side, effort and comment belong to each set. A drop can move from weighted pull-ups to bodyweight alone to assistance. Preserve the lifter's actual inputs independently of the targets.

Resume the prepared sequence and pending details after navigation or restart. Correct or delete a recorded stage with the normal editor and confirmation. Keep surviving times intact. Apply the [group rules](2026-12-31-compose-workouts-from-templates.md#groups-after-removal-or-an-early-finish) when deleting or ending early. A missed boundary gets no special recovery UI. Never split a measured interval into invented stage times.

Use [ordinary prefill](../specs/2026-12-27-prefill-set-details.md) with no group-specific rule. If the last recorded drop was 40 kg x 10, the next untargeted set in the same Exercise can suggest those values. A new Exercise with the same name starts without those suggestions. Earlier workouts are available through the planned [manual copy action](2026-12-30-copy-set-values-from-history.md).

## Acceptance direction

- Log all three stages with Start and Stop for each and no typing between drops. Verify that the time changing weights is rest.
- Reopen the Session and recover the three loads and rep counts in order. The three drop stages alone total 24 reps and 1,400 kg-reps. Count each contribution once.
- Preserve measured times when correcting a weight or rep count. Never invent timestamps for unmarked drops.
- Use [End sequence](2026-12-31-compose-workouts-from-templates.md#follow-or-end-a-sequence) after stage two. Offer the two pending results and keep stage three as an ordinary planned set. Preserve other sequences and ordinary recording.

## Implementation

## Prepare and record stages

1. Add [the shortcut](#preparing-a-drop-set) to the Template editor's Add set dropdown. Map the [three-stage example](#example) to the [shared sequence](2026-12-31-compose-workouts-from-templates.md). Keep a distinct set ID per stage. Attach group information to the Session copy so an edit to the source cannot rewrite history.
2. Use the [current timer](../specs/2026-12-27-focus-set-timer.md) for each stage. The shortcut defers the [editor](../specs/2026-12-27-redesign-set-entry.md) until the end by default. Honor changes made in Results independently of Groups. Measure taps between loads with confirmation on and off. Keep measured rest, pending details and actual results separate from planned values.
3. Reuse [set entry](../../../src/app/workouts/set-editor/set-editor.tsx) with stage navigation. Advance only after a successful save. Resume pending results without overwriting previous entries. Preserve ordinary [prefill](../specs/2026-12-27-prefill-set-details.md), [Progress](../specs/2026-12-27-inspect-training-progress.md) and [backup](../specs/2026-12-28-back-up-profile-preferences.md) behavior.

## Verification direction

- Cover timed holds, side-specific sets, weighted, unassisted and assisted pull-ups. Verify stage navigation keeps effort and notes separate. Check a missed boundary stays one interval. Test deletion and early finish with two, one and zero recorded stages remaining, including both choices for one survivor.
- Verify the final 40 kg x 10 can prefill the next untargeted set in this Exercise only. Repeat in a second occurrence and a new Session. Verify no stage crosses those boundaries.

- Check that 80 x 8, 60 x 6 and 40 x 10 contribute 1,400 kg-reps. Correct the middle stage to 5 reps and verify 1,340 kg-reps with the same recorded times. Verify three recorded sets in Progress and one expandable drop set in history. Compare tension and exposure with three ungrouped sets using the same measurements.
- Cover cancellation, a failed write and retry, restart, End sequence after two stages and a backup round trip. Verify that the third stage stays planned and another sequence remains available. Confirm that no stage is lost or duplicated and that an ordinary set remains unchanged.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare the same sequence before and after. Record iOS checks when available.

[Workout implementation order](../README.md#workout-implementation-order)
