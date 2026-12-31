# Alternate exercises in supersets

I want to move between Exercises without finding each one in the Session list after every set. If a station is occupied, I want to end the superset and continue the rest of my workout.

## What works today

I can already log a bench press, a row, another bench press and another row. Each set belongs to its exercise. On a phone I can go back to the Session and open the other exercise. The opportunity is to make that switch easier while keeping the [current workout hierarchy](../specs/2026-12-27-navigate-workout-details.md).

## Prepare one round

Choose **Add superset** from the arrow beside **Add exercise** in a Template. Keep the ordinary action one tap. Name the superset, specify the number of rounds and list the sets of one round in order. Allow any number of Movements. A compact [drop set](2026-12-31-record-drop-sets.md) row opens its stages in the existing drop set editor.

| Position | Movement | Target |
| --- | --- | --- |
| 1 | Bench press | 80 kg x 8 |
| 2 | Dumbbell row | 30 kg x 10 |
| 3 | Dumbbell row | 30 kg x 10 |

Three rounds produce nine individually timed sets. Each row is explicit. The round count is the only repetition control. Leave sides open for ordinary entry after lifting. The lifter can prescribe individual sides later in the Template. There is no side-order selector or sets-per-round field.

Create fresh Exercises for the superset. In this example both rows belong to the same new Dumbbell row Exercise, which has six sets across the three rounds. Existing warm-ups under the same Movement stay separate. Repeating the shortcut creates another independent copy.

Start with identical rounds, one result entry point per round and one history group for the superset. Expand any drop stages into individual sets in this sequence, keeping their nested groups. Adjust individual targets in the ordinary Template editor. Use the [general constructor](2026-12-31-compose-workouts-from-templates.md#three-independent-choices) for unequal rounds, a different order or grouping existing sets.

## Two-round example

Prepare two rounds of bench press and cable row using the Superset shortcut in the [Template constructor](2026-12-31-compose-workouts-from-templates.md#three-independent-choices). It alternates the sets, offers results after each round and groups the superset in history. The lifter can adjust those choices separately before training.

After stopping bench press set 1, I see "Cable row - Set 1". I can switch stations and tap Start without typing. I enter both sets' results during the rest after rows. The next suggestion is "Bench press - Set 2". A suggestion alone never starts a timer or records a set.

If the cable station is busy, [End sequence](2026-12-31-compose-workouts-from-templates.md#follow-or-end-a-sequence) offers my outstanding results and returns me to ordinary recording. I can do another bench press set manually. A separate shoulder finisher remains ready to follow.

Keep each set under its own Exercise. Show the superset and round in history so I can see which sets went together, including a round containing [drop sets](2026-12-31-record-drop-sets.md). Ordinary warm-ups stay outside the group. Preserve this context after editing or deleting the source Template.

## Enter results between rounds

Use the ordinary editor for one pending set at a time. Show the round and position. Start with the earliest pending set in actual execution order, including any deferred from earlier rounds. Flag this interaction for hands-on testing in the combined review.

- **Save and next** saves this set and opens the next pending result. After the last result, **Save** returns to the next planned set if one remains. Start stays manual.
- **Back** respects unsaved changes and leaves outstanding details pending. It never ends the sequence. The lifter can start another round before finishing data entry.
- Rest continues throughout entry. Check whether chronological order and the return after Save feel natural during a hands-on trial.

## Interruption and removal

Preserve the current sequence position and pending results across navigation and app restarts. Reopen at the same point, whether between sets or reviewing results. Keep saved work and recorded times intact. Never start a new timer on return. Only **End sequence** abandons an unfinished sequence.

When deleting an Exercise, use the ordinary deletion confirmation to show the affected sets, rounds and groups. Cancel leaves them intact. Confirm removes that Exercise and its sets. Preserve the remaining measurements, pending results and relative execution order. Apply the [shared group rules](2026-12-31-compose-workouts-from-templates.md#groups-after-removal-or-an-early-finish), including the choice to keep or dissolve each group left with a single recorded member. No separate reconstruction flow is needed.

## Rest between sets

There is one rest interval at a time. It begins at the recorded end of a set and ends when any new set actually starts, including a set of a different exercise. Opening another exercise or its idle timer leaves rest running. An early start cancels any pending rest cue. There are no parallel rest timers.

A [program](../stories/2026-12-28-share-training-programs/README.md#rest-between-sets) can prescribe a different rest after each set. If I finish squats at 12:00 with 180 seconds prescribed and start curls at 12:01, the recorded rest is 60 seconds. The squat cue at 12:03 is canceled. The next rest begins when I finish curls.

## Acceptance direction

- Make repeated switches easier than returning to the Session list each time. Keep the next exercise and set identifiable before Start, even on a narrow phone.
- Record two rounds of bench press and rows. Each Exercise retains its own two sets, their timing and results. Progress counts four performed sets, with the usual workload calculations.
- Repeat the three-set round three times after two ordinary bench press warm-ups. Check nine new sets, three result entry points and unchanged warm-ups. Choose sides after the lifts and check that [prefill](../specs/2026-12-27-prefill-set-details.md) stays within each new Exercise and side.
- Repeat shoulder press, a three-stage lateral raise drop set and rear delt fly for three rounds. Check 15 sets, three result entry points, one superset group and three nested drop groups.
- End the sequence after the first bench press. Preserve its timing, offer its pending details and leave the other three sets planned. Verify the separate finisher still works.
- Restart once between sets and once partway through entering results. Resume from the same point without duplicate sets or lost pending details. Verify that a sequence explicitly ended stays ended.
- Cancel and then confirm removing one Exercise across several rounds. Check the preview against actual removals, surviving times and order, empty groups, both choices for one survivor and unaffected sequences.
- Verify the rest example above. Switching screens and a failed Start leave the interval intact. A successful Start ends it once and cancels any outstanding cue.

## Implementation

## Prepare and follow rounds

1. Expand the [round draft](#prepare-one-round) into ordinary sets with fresh IDs. Reuse a new Exercise for repeated rows of the same Movement within this superset only. Keep round order and explicit row positions. Expand drop stages into the same sequence and copy their groups per round. Save independent sets so editing one target leaves the others intact.
2. Use the existing Session, Exercise and set IDs. Let the shortcut prepare one sequence with [set details](../specs/2026-12-27-redesign-set-entry.md) after each round. Follow the edited result entry points with the [timer](../specs/2026-12-27-focus-set-timer.md). Preserve grouping in history and backups independently of the source Template.
3. Trial the [results flow](#enter-results-between-rounds) on a phone. Defer a full round, enter some results, go Back and continue lifting. Verify failed saves leave the current draft open. Keep live reordering out of this flow. Include chronological entry and return after Save in the final hands-on review.
4. Persist the current sequence position and pending result references with the Session. Test [resuming](#interruption-and-removal) after navigation, restart and explicit End sequence. Use the ordinary Exercise deletion preview, remove only confirmed references and update surviving groups and positions together. Verify repeated titles, multiple rounds and an independent finisher.

## Verification direction

- Extend the [set history tests](../../../tests/unit/app/workouts/exercise-detail/set-history.test.ts) for alternating exercises. Use the [Session timeline](../../../src/app/workouts/exercise-detail/set-history.ts) to measure actual rest. Test that navigation and failed starts never end rest. Where cues are available, check cancellation on successful Start and no stale cue when returning to the previous exercise.
- Test the [two-round example](#two-round-example) and the [nine-set and fifteen-set cases](#acceptance-direction) with both Stop preferences. Check repeated insertion, unchanged warm-ups, sides chosen after Stop, a later single-round edit, deferred results and correct Progress totals. Confirm the narrow layout keeps the drop stages editable one at a time.
- During implementation run `bun run check`, `bun test` and `git diff --check`. Follow the [redesign checks](../README.md#redesign-checks) on Android at 320 dp and Fold7 cover width. Compare before and after with the same exercises and capture any iOS results available.

[Workout implementation order](../README.md#workout-implementation-order)
