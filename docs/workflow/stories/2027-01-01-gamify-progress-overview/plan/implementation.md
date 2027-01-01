# Build the Progress overview

## 1. Calculate experience from the active profile

- Award 10 XP once per local training date. Include recorded work imported or logged before release. Derive the dates from existing history so a restored profile receives the same credit as a profile with the same history entered by hand. No streak penalties or anti-cheat checks.
- Keep the attendance calculation separate from level progression. Give the level calculation total XP as its input. Each successive level requires more XP. Carry any excess into the next level and show the remaining distance. The [cost curve and any goal rewards](../questions.md) are open.
- Keep lifetime XP independent of the selected reporting period and current performance. Apply ordinary corrections to the underlying history. Time away from the gym alone never reduces XP.

## 2. Establish the evidence

- Extend [Progress](../../../../../src/app/progress/progress-screen.tsx) with an Overview sibling beside Muscles and Exercises. Keep the training data with the [provider](../../../../../src/app/progress/progress-provider.tsx). Reuse [local date ranges](../../../../../src/app/progress/period/period.ts) across DST. Preserve the shared period of the two existing reports.
- Put pure comparison helpers under the Overview owner. Read recorded Sessions and Movement settings from the active profile. Reuse [effective load](../../../../../src/shared/body-load.ts) and [completed time](../../../../../src/shared/helpers.ts). Key contributing sets by Session, Exercise occurrence and set ID. Never count plans, running timers or missing results as completed lifts.
- Return per-movement evidence with separate side readings, reasons a value was omitted and references to contributing sets. Use actual intervening timestamps within the Session. Interleaved work, unresolved timing and sequence transitions need explicit coverage. Never treat prescribed rest as measured rest.
- Keep failed attempts visible. A zero-rep attempt cannot raise Max weight or volume. Keep its recorded time under the existing [Tension rules](../../../specs/2026-12-07-track-tension-time.md#progress-metrics). Compare rep work with rep work and holds with holds. Show unavailable changes for missing or zero baselines.

## 3. Keep the answer short

- The [focus decision](../questions.md) determines which evidence drives the headline. Avoid a vote across every exercise. Leave the movement list, chart breakdowns and [weekly target map](../../../../../src/app/progress/muscles/muscle-map/muscle-map.tsx) in their existing reports. Link to the relevant detail for evidence.
- Separate a measured decrease from an untested movement. Use a dated last result when available. Never turn absence into zero performance or estimate a loss from time away. A decline outside the training focus can remain visible in Exercises without cancelling the main achievement.
- The [weekly targets](../../../../../src/store/weekly-targets.ts) describe current per-muscle workload ranges. They have no goal history. If the focus requires a new saved goal or a bonus for milestones, define its ownership, baseline, edits, Movement rename and merge behavior, backup and restore before adding it. Avoid applying today's goal retroactively to past training.
- Reuse the same results for [export](../../2027-01-01-share-progress-reports/README.md). Keep the scope of the comparison distinct from the history used to calculate XP.

## 4. Verify before release

- Test the [worked examples](../README.md#review-examples), different rest and effort, sparse history, contradictory sides, repeated IDs, incomplete bodyweight and timed holds. Changing an unrelated exercise must leave the focused result intact.
- Verify attendance after multiple Sessions on one day, a break, corrections, import, restore and a profile switch. Test zero XP, both sides of each level threshold, increasing costs and crossing multiple levels at once.
- Preserve searches, scroll position and selection across detail navigation. Update [Android checks](../../../../../tests/e2e/flows.ts) that currently assume Muscles opens first. Check all three destinations and the original weekly map.
- Run the [redesign checks](../../../README.md#redesign-checks), including before and after images on disposable Fold7 API 36 profiles at 411 dp and 320 dp with enlarged text. Verify both languages, light and dark themes, empty and partial results, long names and accessible labels.
