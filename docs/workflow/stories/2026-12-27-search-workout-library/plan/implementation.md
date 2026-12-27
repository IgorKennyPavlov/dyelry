# Find templates and exercises in Library

## Implementation

1. Replace or adapt the ten-item slice in [TemplateList](../../../../../src/features/workouts/template/template-list.tsx). Apply search, muscle filters and ordering across the entire collection first. Use stable IDs for actions, including when duplicate names are visible. Keep [template copying](../../../../../src/features/workouts/copy-template-to-session.ts) intact.
2. Build Exercises from [both workout sources](../../../../../src/global/hooks/use-all-session-data.ts) through [ExerciseData](../../../../../src/features/exercise-data/exercise-data.tsx). Derive missing metadata, tracking defaults and all muscle memberships from the exact title. Do not persist normalized search terms.
3. Use virtualized rows and separate local list state. Offer name and set count ordering for Templates. For Exercises, offer name and most recent use from actual sets. Do not guess Template usage from matching names. Preserve the existing fallback order for ties and unused items. Make filters searchable when their choices grow long.

## Verification

- Test full-collection filtering, clear, ordering, result counts, mixed scripts, duplicate labels, multiple muscle shares and a title with no metadata. Include a match at position 100.
- On Android switch lists with a filter active, open details and return. Create a session from a filtered template and verify fresh IDs, planned values and an untouched template. Repeat with a failed write.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
