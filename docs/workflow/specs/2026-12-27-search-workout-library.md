# Find Templates, Movements and Programs in Library

The [Library selector](2026-12-27-organize-training-tabs.md) stays above the active [list](../../../src/app/library/library-list.tsx). The [search field](../../../src/shared/components/search-field.tsx) and the Filters and sort button share one row with space between controls and above the first result.

Templates and Movements each retain their query, filters, sort and scroll position. The badge counts selected filters only. Search and sort do not increase the count. A custom sort highlights the icon. The search field's clear button removes only the query. Clear in Filters and sort resets the active list. The search accessibility hint gives the result count. A distinct no-match message separates filtered results from an empty collection.

[Search and sorting](../../../src/app/library/catalog.ts) operate on the full collection and preserve stored order. Search ignores case. Exercise identity uses the exact title. Template actions use IDs even when names match.

## Templates

[Templates](../../../src/app/library/templates/template-list.tsx) match by name or contained exercise, filter by muscle and sort by name or descending set count. Ties retain stored order. Each [row](../../../src/app/library/templates/template-row.tsx) shows exercise and planned set counts. Tap the title to inspect. Edit, Duplicate and Create session each pair an icon with a label. The actions wrap when their labels need more room. Add opens a blank editor.

The row and [editor](../../../src/app/workouts/workout-editor/workout-editor-screen.tsx) [duplicate the saved template](../../../src/app/workouts/copy-to-template.ts) with a localized copy suffix and fresh IDs. Copies retain exercise titles, set positions, sides and [optional prescriptions and sequences](2026-12-31-compose-workouts-from-templates.md). The row opens the copy for editing. The editor requests a return to the list and protects dirty drafts. [Create session](../../../src/app/workouts/copy-template-to-session.ts) creates planned sets and switches to Sessions only after a successful write.

## Movements

The [Movement list](../../../src/app/library/exercises/exercise-data.tsx) includes [independent saves](2026-12-31-introduce-movements.md), Session and Template references and Program steps. Search matches title fragments and localized names of configured muscles, including zero and legacy null shares. Filters cover muscle, missing distribution, Reps or Time and unilateral status. Rows open Movement settings. Saving a name alone does not assign muscles.

Default order puts titles without metadata first, then orders each group by title. Name sorting uses locale comparison. Recent use takes the latest valid start of a non-planned session set. Ties and unused titles follow default order.

## Programs

[Programs](../../../src/app/library/programs/program-list.tsx) searches the plan title, author and Movement names. Switch between recent use and name. The title opens all steps in Library. [Add session](2026-12-28-share-training-programs.md#choosing-a-workout) can open the next step directly. The visible placeholder is short and the accessibility label names the collection.

## Verification

General checks a disposable Android Fold7 running SDK 58 with Hermes at cover width and 320 dp, in both languages and themes, with font scale 1.35. With 100+ items in each list, checks cover movement search in Template 100, Pecs search, zero results, independent filters, scroll position after exercise detail, the Unilateral result and scaled filter controls.

Denied session creation preserves file bytes and the filter. Retry creates planned values and fresh IDs and preserves source order. After rebase, both duplicate actions produce matching saved fields on a six-exercise fixture with repeated titles and unilateral plans. The original and two copies have 39 distinct IDs in total.

[Catalog tests](../../../tests/unit/app/library/catalog.test.ts) cover sorting and duplicate-label order. [Copy tests](../../../tests/unit/app/workouts/copy-to-template.test.ts) cover saved fields, naming and IDs. iOS and TalkBack audio remain unverified.
