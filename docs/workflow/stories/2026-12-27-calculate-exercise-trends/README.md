# Calculate exercise trends

I want to compare my performance at the same movement across Sessions, even if I change my rep count, load or number of sets.

## Acceptance

- Use the active profile's selected Sessions and the current tracking mode for the exact exercise title. Combine matching slots within a Session. Keep different Sessions on the same date separate, sorted chronologically with stable IDs. Exclude planned sets and include recorded work from the current Session.
- Both modes offer Max weight in logged kg. Reps adds Max set volume and Total volume in kg·reps. Use logged kg times reps for each set, before any muscle allocation. Time adds Max time and Total time from valid completed set durations, excluding rest. Use actual elapsed time, independent of estimated muscle tension.
- Return the set values and all tied maxima. Keep totals distinct from maxima. Exclude unavailable inputs only from measures that need them. Preserve measured zero, mark partial totals, and leave wholly unmeasured results unavailable. Distinguish left and right without adding them together or doubling unsided work.
- No new workout format, rep filter, predicted maximum or write to stored data.

[Implementation plan](plan/implementation.md) | [Workflow](../../README.md#progression-charts)
