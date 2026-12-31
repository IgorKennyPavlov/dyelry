# Compose workouts from Templates

I want to prepare part of a workout once, add it to a Session and get through the sequence without filling in details while changing weights or moving between machines. An ordinary workout should stay as simple as today.

## Use a Template for all or part of a workout

Keep **From template** in the [Add session design](../2026-12-28-share-training-programs/README.md#choosing-a-workout). A Template can be as simple as a list of Exercises. It can also use the same optional [targets as Programs](../2026-12-28-share-training-programs/README.md#set-targets), including weight or bodyweight adjustment, reps or duration, side, effort, rest and instructions. A target never counts as a result.

Insert a Template into an existing Session or another Template by appending an independent copy of its contents. Preserve order, prescriptions, instructions, result entry points, groups and each sequence's boundaries. Give copied Exercises and sets fresh occurrence IDs. Reuse [Movements](../../tasks/2026-12-31-introduce-movements.md) by exact name. Allow repeated insertion. No nested Template or live reference remains. Editing or deleting the original leaves copies and history intact.

## Independent sequences

A workout can contain any number of guided sequences alongside ordinary sets. Each set belongs to at most one sequence. Sequences cannot contain other sequences. The lifter chooses which part of a Session to open. Within one Exercise, three ordinary sets can precede a three-stage drop set.

For example, insert "Finishers" into "Upper body". The resulting workout has four independently accessible parts.

| Part | How it runs |
| --- | --- |
| Bench press and barbell curl | Original ordinary Exercises |
| Lateral raise drop set | First copied sequence |
| Biceps and triceps superset | Second copied sequence |
| Dead hang | Copied ordinary Exercise |

Ending the superset early leaves the lateral raise sequence available exactly as prepared. The copied dead hang stays ordinary. A [shared Program](../2026-12-28-share-training-programs/README.md#prepared-sequences) can carry these same optional choices.

## Save selected Exercises as a Template

Select Exercises from a Session to reuse their structure. Keep the creation form short. Offer one **Set targets** field when there is a meaningful choice. Hide unavailable options and keep the resulting Template editable.

| Choice | What to carry over |
| --- | --- |
| Structure only | Exercises, sets, sides, order, result entry points and groups |
| Original prescriptions | Structure plus the original targets and instructions. Leave unspecified values open. |
| Recorded results | Structure plus available loads, reps and timed hold durations as new targets. |

Proposed default for the first UI check - use original prescriptions when present, otherwise structure only. Never copy personal notes, Session timestamps or completion state. A measured rep set duration is not a timed hold target.

## Three independent choices

Open the constructor from a Template when preparing a sequence. The same set list has three modes. An ordinary Template needs no visit to this screen.

| Mode | What the lifter controls |
| --- | --- |
| Order | Rearrange individual sets, initially in Exercise order. Show Movement, set number, side and available targets. |
| Results | Check the sets after which to enter results. Start with every set checked. Always offer entry after the last set. |
| Groups | Select and name sets that belong together in history. Groups can nest and have no effect on timing, entry or navigation. |

Keep **Add set** and **Add exercise** as one-tap actions. In the Template editor, use a separate dropdown arrow alongside the main action. Give it a full-height touch target at least 48 dp wide and its own accessible label. Add set offers [Add drop set](../2026-12-31-record-drop-sets/README.md). Add exercise offers [Add superset](../2026-12-31-alternate-exercises-in-supersets/README.md) and Insert template. A shortcut populates the same editable controls and never replaces the main action. Keep ordinary warm-ups outside the group. Never infer groups from timing, loads, names or delayed entry.

- Three rounds can form a single superset group with three result entry points.
- A superset of two drop sets can have one result entry point and three groups, one outer group and two inside it. It runs as a single sequence.
- Three ordinary sets can share one result entry point without any group.

## Follow or end a sequence

After each successful Stop, retain the measured set even when details are pending. Between entry points show the next Movement, set, target, rest and Start. At an entry point offer pending sets in actual execution order. Allow partial entry and later review, including after leaving the screen or restarting. Finishing a workout can leave details outstanding.

Between sets, **End sequence** offers pending details and returns to ordinary Session navigation. Preserve recorded sets, their times and history context. Leave unperformed sets available as ordinary planned sets. Keep every other sequence, the original Template and the running rest interval intact. If a machine is occupied, the lifter can end this sequence and continue manually. Keep reordering, pointer controls and sequence construction out of live recording.

## Timing and history

Each performed set has its own manual Start and Stop. A successful Stop preserves its measured end even when the results come later. Changing the weight or walking to another station takes place during rest. Only the next successful Start ends it. A planned step alone cannot record a result. Do not reconstruct stage boundaries from a single duration.

Keep Stop confirmation on by default. Let the lifter turn it off in Settings. With it off, a tap stops the current set directly. Respect the choice without imposing another confirmation or a delay. Each accepted action applies once. Starting the next set still requires its own action.

Keep each underlying set accessible in history. Count each recorded set once using ordinary Progress rules for totals, muscle assignments, volume, tension and exposure. Group headings and planned entries contribute nothing.

## Groups after removal or an early finish

Keep groups with two or more remaining recorded sets. If one set remains, offer the lifter a choice to keep it grouped or dissolve the group, in the existing deletion confirmation or when ending early. Propose keeping the group by default. Remove empty groups automatically. Count recorded members across nested groups. Dissolving a group from history preserves its sets and measurements. These rules apply to drop sets, supersets and custom groups.

## Previous values

Apply the [same target rules as Programs](../2026-12-28-share-training-programs/README.md#prefilling-program-sets). Automatic values come from earlier eligible sets of this Exercise, filtered by side where applicable. Only the lifter's own measured body weight can come from another Exercise in the same Session. Groups and sequences do not change these rules. [Copying a historical set](../../tasks/2026-12-30-copy-set-values-from-history.md) is a separate, deliberate action.

## Acceptance direction

- Create a plain workout and complete it with the existing controls. Repeat with a prepared sequence. No extra configuration or technique picker appears on ordinary sets.
- Insert "Finishers" twice. End one superset after the first biceps set, record an ordinary set, restart and fill in the outstanding details. Check the remaining plans, other copy, source Template, measured times and exercise histories.
- Save a set prescribed as 85 kg x 8 and performed as 80 kg x 7. Check all three target choices, including the option to leave targets empty. Verify that editing the new Template leaves the Session unchanged.
- Perform two successive loads on each of two alternating Movements. Review four timed sets, their group context and their actual results. Progress matches the same four sets recorded individually.

[Implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
