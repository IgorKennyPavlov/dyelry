# Find templates and exercises in Library

I can find a template or movement in a large Library without paging through unrelated entries. Each collection keeps its own place while I switch between them.

## Direction

- Keep the Library selector visible and put search, filters, sorting and a result count above the active list. Clear filters without losing the other list's state.
- Search templates by name and contained movement. Show exercise and planned set counts. Keep add, inspect, edit, duplicate and create-session operations distinct.
- Search Exercises by part of the title or muscle name, ignoring case. Offer filters for muscle, missing distribution, Reps / Time and unilateral status. Show mode and configured muscles, with an explicit empty state. Tap a movement to open its Exercise Data.

## Acceptance direction

- With 100 items in each list, a match beyond the first ten is reachable immediately. Typing or sorting never changes stored order, merges distinct titles or alters workout data.
- A compound exercise can match any of its muscles. A template-only title is discoverable. Filtering to zero results offers a way back without suggesting that the collection is empty.

Builds on [Organize Sessions, Library and Progress](../../tasks/2026-12-27-organize-training-tabs.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
