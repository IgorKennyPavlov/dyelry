# Share and follow training programs

This is a preliminary plan for discussion. Resolve the [open questions](../questions.md) before moving to a task. Start with the program and workout lifecycle, then settle scheduling, prescriptions, exercise matching and navigation. Use those decisions to define the public format and storage rules.

## Example to test the design

An illustrative JSON file might look like this. Field names and the proposed `.dyelry` extension are provisional.

```json
{
  "version": 1,
  "title": "Strength Foundation",
  "author": "Coach",
  "description": "Two sessions with a rest day between them.",
  "workouts": [
    {
      "title": "Lower A",
      "day": 1,
      "exercises": [
        { "title": "Squat", "sets": [{ "weight": 80, "reps": 8 }, { "weight": 80, "reps": 8 }] }
      ]
    },
    {
      "title": "Upper A",
      "day": 3,
      "exercises": [
        { "title": "Bench press", "sets": [{ "weight": 60, "reps": 8 }] }
      ]
    }
  ]
}
```

Try the file with a Sunday start. Lower A would appear on Sunday and Upper A on Tuesday in the following week. Try the same file at the lifter's own pace, then omit both `day` fields to test a sequence with no calendar. Keep the sample provisional until the public schema and units are agreed.

## Implementation direction to explore

1. **Model the run.** Give each workout occurrence its own identity. Derive Next from the ordered outcomes so completing a later workout cannot discard an earlier one. Track workouts in progress separately so Resume can point to a different workout than Next. Use local calendar dates for plans and real set timestamps for history.
2. **Define the exchange format.** Provide a human-readable versioned schema, examples, validation errors and compatibility guidance. Test whether an independent generator can produce an importable file using only those materials. Keep calculations in the author's tool. The example above is a possible export of its results.
3. **Preview and add.** Validate the whole file, present the proposed matches and let the recipient cancel. [Exercise identity](../../../specs/2026-12-27-search-workout-library.md) currently depends on exact titles. Explore reusing compatible definitions, adding missing ones and mapping conflicts explicitly. Keep this operation separate from [selective backup restore](../../../specs/2026-12-28-back-up-profile-preferences.md), which replaces selected collections. Respect [profile boundaries](../../../specs/2026-12-30-isolate-profile-storage.md).
4. **Show the plan.** Explore a searchable Programs section beside Templates and Exercises in Library. Show the active mode, completion count and every occurrence, including its date when scheduled. Let a lifter inspect and start any workout. The [weekly list](../../../specs/2026-12-27-browse-weekly-sessions.md) shows undated Sessions in every week today. Consider displaying planned rows from the run directly and creating the linked Session on the first successful set start. Keep one entry when it moves from planned to active.
5. **Log the actual work.** Reuse the existing exercise hierarchy, [timer](../../../specs/2026-12-27-focus-set-timer.md) and editor. [Templates](../../../specs/2026-12-28-plan-bodyweight-sets.md) carry only structure and side. Keep program targets separate from Template positions and [recorded loads](../../../specs/2026-12-28-track-bodyweight-loads.md). Explore prefilling prescribed fields first, using [history](../../../specs/2026-12-27-prefill-set-details.md) for missing values and respecting [bodyweight and side rules](../../../specs/2026-12-28-prefill-bodyweight-sets.md). For weighted pull-ups, distinguish the planned extra 15 kg from the lifter's measured body weight.

## Verification direction

- Test Next after out-of-order starts and completions, explicit skips, gaps, unrelated Sessions and restart. Include repeated names and a case where no workouts remain.
- Test both modes with identical input, local week boundaries, rescheduling, a partially completed workout and changed actual results. Confirm that only recorded work affects Progress, rest and future prefill.
- Exercise invalid and unsupported files, duplicate imports, conflicting Exercise Data, cancellation, failed writes and profile changes with disposable data. Check backup round trips and partial restores against the decisions in the story.
- Run `bun run check`, `bun test` and `git diff --check` during implementation. Verify the agreed flows on Android at narrow and Fold7 cover widths. Follow the [redesign checks](../../../README.md#redesign-checks) and record iOS checks when available.

[Story](../README.md) | [Open questions](../questions.md)
