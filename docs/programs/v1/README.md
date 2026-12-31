# DYELry Program version 1

Send a UTF-8 JSON file such as [strength-foundation.dyelry.json](strength-foundation.dyelry.json) or [upper-lower.dyelry.json](upper-lower.dyelry.json). The latter combines two sequences and an ordinary timed hold. Either can be imported offline from Programs or the profile menu. A shared program starts at step one. Use a profile backup to preserve personal Next and Taken state.

Validate against [schema.json](schema.json), JSON Schema 2020-12, then apply the checks below. Readers use the exact format DYELryProgram and integer version 1. A newer format needs its own reader. Unknown properties, IDs, repeated-workout shorthand, recorded measurements and personal progress are invalid. Supply every step, exercise and set in full, in order. Titles are case-sensitive and have no leading or trailing spaces.

## Prescriptions

A set can be an empty object. Weight uses nonnegative kilograms, reps use whole nonnegative counts, duration uses positive seconds and restAfter uses nonnegative seconds. For weight, reps, duration and adjustments, a number is exact. A pair gives inclusive bounds in ascending order. Use null only for one open end. A single max can request heaviest weight, most reps, longest hold or most added resistance. For assisted loads use min for least assistance. A load extreme needs a numeric or ranged reps or duration target. For a one-rep maximum set weight to max and reps to 1.

Use bodyLoad with kind only, weighted or assisted. The latter two need amount in positive kilograms or a permitted range or extreme. A person's body mass belongs to recording. Sides are left or right, one set each. Optional effort values are likeNothing, easy, ok, hard and failed. Comments at program, workout, exercise and set level are instructions. Write substitutions in plain text. Calculate percentages externally and provide kilograms. DYELry does not infer exercises, sets or targets from comments.

## Cross-field checks

- Every exerciseData key matches a listed exercise title exactly. Omission implies bilateral Reps with ordinary weight. A duration needs trackingMode Time. A Time exercise cannot prescribe reps. A side needs unilateral true. A bodyLoad needs bodyWeightRate above zero and at most 100. Ordinary weight and bodyweight tracking exclude one another. Individual muscle percentages can sum above 100.
- Each step optionally lists sequences. Positions in order use one-based exercise and set numbers within this step. Every reference must exist. A set can occur in at most one position across the step. Unreferenced sets stay ordinary.
- A true entry requests results after this set. The final position must have entry true. A positive round is an optional display label. Each position can list unique one-based indexes in its own sequence's groups. Each named group needs at least one set. Two groups can have disjoint or nested membership. Partial overlap is invalid. Groups contain sets only, so circular references cannot arise. There are no nested sequences.
- restDaysAfter is an optional whole number of days, including zero. Estimate the span as one day per workout plus the specified intervals before the last workout. Omit the estimate if an interval is missing. The last recommendation is informational.

The optional source must be an absolute URL. Revision is a label. Importing a revision or sharing a local edit makes a separate copy. No application permission or network call is needed to read attribution.
