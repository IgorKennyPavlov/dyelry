# Find templates and exercises in Library

I can find a template or movement in a large Library without paging through unrelated entries. Each collection keeps its own place while I switch between them.

## Direction

- Keep the Library selector visible and put search, filters, sorting and a result count above the active list. Clear filters without losing the other list's state.
- Search templates by name and contained movement. Show exercise and planned set counts. Keep add, inspect, edit, duplicate and create-session operations distinct.
- Search Exercises by part of the title or muscle name, ignoring case. Offer filters for muscle, missing distribution, Reps / Time and unilateral status. Show mode and configured muscles, with an explicit empty state. Tap a movement to open its Exercise Data.

## Acceptance criteria

- With 100 items in each list, a match beyond the first ten is reachable immediately. Typing or sorting never changes stored order, merges distinct titles or alters workout data.
- A compound exercise can match any of its muscles. A template-only title is discoverable. Filtering to zero results offers a way back without suggesting that the collection is empty.

Builds on [Organize Sessions, Library and Progress](../specs/2026-12-27-organize-training-tabs.md).

## Implementation

1. Replace or adapt the ten-item slice in [TemplateList](../../../src/features/workouts/template/template-list.tsx). Apply search, muscle filters and ordering across the entire collection first. Use stable IDs for actions, including when duplicate names are visible. Keep [template copying](../../../src/features/workouts/copy-template-to-session.ts) intact.
2. Build Exercises from [both workout sources](../../../src/global/hooks/use-all-session-data.ts) through [ExerciseData](../../../src/features/exercise-data/exercise-data.tsx). Derive missing metadata, tracking defaults and all muscle memberships from the exact title. Do not persist normalized search terms.
3. Use virtualized rows and separate local list state. Offer name and set count ordering for Templates. For Exercises, offer name and most recent use from actual sets. Do not guess Template usage from matching names. Preserve the existing fallback order for ties and unused items. Make filters searchable when their choices grow long.

## Verification

- Test full-collection filtering, clear, ordering, result counts, mixed scripts, duplicate labels, multiple muscle shares and a title with no metadata. Include a match at position 100.
- On Android switch lists with a filter active, open details and return. Create a session from a filtered template and verify fresh IDs, planned values and an untouched template. Repeat with a failed write.

Apply the [shared checks](../README.md#redesign-checks) to this story.

## Decisions and status

Recent use takes the latest valid start of a non-planned session set. The row and editor [copy the saved template](../../../src/features/workouts/copy-to-template.ts) with fresh IDs and the localized copy suffix. They carry over titles, weight, reps and side. The row opens the saved copy for editing. The source editor requests a return to the list and protects dirty drafts.

General verified both lists, filters, long text, scroll retention, failed creation and retry, duplication, planned values, fresh IDs and intact sources on the Fold7 before the copy actions were aligned. The shared copy behavior awaits independent review.
