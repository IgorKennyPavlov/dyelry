# Share and follow training programs

## Public program format

A Program is an ordered list of self-paced workouts. [Version 1](../../programs/v1/README.md) defines the JSON file, [schema](../../programs/v1/schema.json) and examples with and without sequences. The file contains instructions, targets and optional Movement definitions. Each step, Exercise and set is explicit. An empty set is valid. Unknown properties, conflicting targets, unsupported versions and private results fail validation before changes.

## Prepared sequences

A step can mix ordinary positions and [guided sequences](2026-12-31-compose-workouts-from-templates.md#independent-sequences). One-based exercise and set positions resolve within the step. Groups are local to the sequence. No position can repeat. Entry after the last position is required. Import, taking a step and sharing preserve order, round numbers, groups and entry points.

## Import and revisions

Import from the avatar or Library > Programs. The file contents identify a Program or a backup. Preview the Program and resolve any differences before saving. Cancel leaves profile data intact. Every import creates an independent copy with fresh IDs, Next on step one and all Taken marks clear. A duplicate name gets a free numbered suffix. Revision and source are descriptive.

## Exercise Data and conflicts

Compare the incoming definitions with local Movements by exact title. New definitions start with the author's values. For reporting differences the local configuration is initially selected. A different recording mode, side setting or bodyweight rate requires a choice. Keep local settings when compatible, adopt the proposed settings or keep both under distinct names. Keep both renames all matching incoming occurrences together. It cannot overwrite an existing name.

Changes affecting existing records use [the same safeguards](2026-12-31-protect-movement-settings.md#protect-the-write) as editing a Movement. Review discarded fields and conversions before confirming. Program, settings and affected workouts commit together.

## Sharing and backup

Share sends the current plan, applicable Movement definitions, instructions and attribution. Profile IDs, timestamps, last use, Next, Taken, notes and results stay private. A [backup](2026-12-28-back-up-profile-preferences.md) includes personal Program state in its own optional collection. Restoring an older backup leaves Programs alone. A missing definition prompts a warning. Resolve incompatible Movements from a step before creating its Session. Compatible steps stay usable.

## Choosing a workout

Library shows all steps. Add session offers a blank Session, a Template or a Program. Select the suggested workout or browse all steps. Preview the plan and rest guidance first. Repeating or skipping ahead is allowed.

## Recommended rest days and estimated duration

An explicit zero means consecutive days. If all intervals before the last step are supplied, the span is the number of workouts plus those intervals in days. An omitted interval suppresses the estimate. Advice on the last workout stays visible. Dates do not control access.

## Next and Taken

Creating a Session marks that step Taken, remembers last use and points Next at its successor. The last step clears Next. Taken can be changed independently. Set Next, restart at step one or clear marks without changing prior Sessions. Taking a step and updating progress succeed together. Editing or deleting a Session does not move Next.

## Editing a step or a Session

Edit a local title, instructions, rest days, Movement or individual target. Each new Session gets its own positions, guidance and sequences. Changing or deleting a Program leaves existing Sessions intact.

## Set targets

[Prescriptions](../../../src/shared/prescription.ts) cover ordinary weight or a bodyweight adjustment, reps or duration, side, effort, rest and instructions. Bounds are inclusive and can be open at one end. Maximum load or minimum assistance requires a numeric or ranged performance target. A lifter can record an actual value outside the range.

## Bodyweight and side

Personal body weight belongs to the measurement. A plan can request unassisted, added weight or assistance. Unilateral side targets identify separate positions.

## Effort and comments

A target effort is guidance. The actual rating defaults to Ok. Instructions stay distinct from personal comments.

## What a Session keeps

The Session retains its original targets and instructions beside the measured results. Progress uses the results. No ongoing Program link is needed.

## Prefilling program sets

Apply each field separately. Exact numbers fill untouched drafts even when suggestions are off. Ranges accept only eligible in-range suggestions. Extreme targets leave the field open. Omitted fields use [ordinary scoped suggestions](2026-12-27-prefill-set-details.md). Manual edits and clears take precedence.

## Targets and previous results

The editor identifies the source of suggested values and allows [deliberate copying](2026-12-30-copy-set-values-from-history.md). For a 60 to 80 kg range and exactly nine reps, an eligible 70 kg supplies the weight and the target supplies nine reps. Save records the actual values.

## Timed sets and audible cues

The timer counts up until manual Stop. In Android Settings, cues start off. When enabled, a single cowbell hit marks an exact duration, a single open bound, the lower bound of a range or the end of rest. A double hit marks the upper bound of a range with two distinct limits. Maximum or omitted duration has no cue. The scheduler skips elapsed thresholds on resumption. Audio delivery depends on app execution and the device.

## Rest between sets

Rest begins at the measured Stop. The most recently started set owns the rest reminder. A new Start cancels the previous interval, including across Movements. Time spent entering results counts as rest. A reminder never starts, stops or saves a set.

## Implementation

1. [Validate shareable programs](2026-12-31-validate-programs.md)
2. [Store and exchange programs](2026-12-31-store-and-exchange-programs.md)
3. [Take program steps](2026-12-31-take-program-steps.md)
4. [Guide program recording](2026-12-31-guide-program-recording.md)

## Verification

Both public examples pass schema and application validation. The Fold7 exercise uses [Upper + Lower](../../programs/v1/upper-lower.dyelry.json) to review import, take both steps and verify the end after restart. A separate import records actual results from a guided round. The [combined review](../README.md#one-review-for-all-nine-stories) includes these transitions, a conflict and a shared copy.

The [nested group tests](../../../tests/integration/guided-program.test.ts) check a superset of two drop sets. Sharing retains all three groups and their common entry point. Ending one copy early leaves the other intact.

[Workout implementation order](../README.md#workout-implementation-order)
