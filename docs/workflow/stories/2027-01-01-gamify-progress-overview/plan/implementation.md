# Build the Progress overview

## 1. Calculate experience from the active profile

- Credit attendance once per local training date. Include recorded work imported or logged before release. Derive the dates from existing history so a restored profile receives the same credit as a profile with the same history entered by hand. No streak penalties or anti-cheat checks.
- For the trial, add one XP per effective kilogram per completed rep and ten per estimated second of tension. Match the first 2,500 base XP per local day. A day with 800 base points earns 1,600. A day with 8,000 earns 10,500. Splitting a Session on the same date cannot increase the match. Keep the underlying load, time, muscle assignments and reports intact.
- Use the [capped volume bonus](evidence.md#muscle-weighting-trial) as the starting rule. Keep coefficients in the app. Start with 0.5 for calves and 1 for every other muscle. Let S be the sum of positive assignments in percentage points. Ignore nulls and zeros. The weighted average is the sum of each percentage times its coefficient divided by S. Use 1 when S is zero.
- Multiply volume XP once by the weighted average and by `1 + min(0.2, max(0, S - 100) / 1000)`. Apply this before the daily match. Leave tension XP, workload reports and performance comparisons unchanged. Keep the coefficients and cap together so they can be rebalanced later.
- Apply current Movement settings and balance rules to all history at the next [shared refresh](#4-refresh-xp-and-medals). Explain the effect of a Movement edit before saving. Identify the calculation version in [shared reports](../../2027-01-01-share-progress-reports/plan/implementation.md).
- Keep daily credit separate from level progression. Give the level calculation total XP as its input. Each successive level requires more XP. Carry any excess into the next level and show the remaining distance. Compare the proposed [level costs](../questions.md#how-quickly-should-levels-get-more-expensive).
- For the workload trial, count each recorded set once before [muscle and side allocation](../../../../../src/app/progress/report/workload.ts). Use effective kg times completed reps for rep work, and completed seconds times the configured tension fraction for both modes. Exclude rest. Never invent a load, rep count or tension rate. Keep unavailable contributions distinguishable from zero. Sum before rounding. Resolve [partial credit](../questions.md#how-should-work-earn-xp) before implementation.
- Keep daily credits by local training date. Sum the selected days for period XP. In the standalone medal trial, only training XP and its daily match count toward the total. Derive the level from lifetime XP. Time away from the gym alone never reduces XP.
- Keep declared ambition out of XP and performance calculations. The same recorded work earns the same credit regardless of prescription.

## 2. Establish the evidence

- Extend [Progress](../../../../../src/app/progress/progress-screen.tsx) with an Overview sibling beside Muscles and Exercises. Keep the training data with the [provider](../../../../../src/app/progress/progress-provider.tsx). Reuse [local date ranges](../../../../../src/app/progress/period/period.ts) across DST. Preserve the shared period of the two existing reports.
- Put pure comparison helpers under the Overview owner. Read recorded Sessions and Movement settings from the active profile. Reuse [effective load](../../../../../src/shared/body-load.ts) and [completed time](../../../../../src/shared/helpers.ts). Key contributing sets by Session, Exercise occurrence and set ID. Never count plans, running timers or missing results as completed lifts.
- Return per-movement evidence with separate side readings, reasons a value was omitted and references to contributing sets. Use actual intervening timestamps within the Session. Interleaved work, unresolved timing and sequence transitions need explicit coverage. Never treat prescribed rest as measured rest.
- [Effort](../../../specs/2026-12-31-explain-set-effort.md) applies to a whole set. Failed can mean a subsequent miss or a breakdown in technique. Completed work marked Failed remains eligible for records, XP and medals. Never subtract a rep or infer clean form. A zero-rep attempt earns tension XP when measured and contributes no volume XP, Max weight or completed-rep record. Keep its recorded time under the existing [Tension rules](../../../specs/2026-12-07-track-tension-time.md#progress-metrics). Compare rep work with rep work and holds with holds. Show unavailable changes for missing or zero baselines.
- For a muscle focus, use [workload contributors](../../../../../src/app/progress/report/workload.ts) to find relevant Movements. Use the focus to select evidence and keep comparisons within a Movement. One set can contribute to several muscles. A workload share cannot tell us why someone trained or how their physique changed.
- Describe the load and work completed, the conditions and how often the lifter repeated it. Avoid inferring muscle growth, tolerance or recovery from volume alone. Omit physique tracking.
- Follow the [bench example](evidence.md#bench-example) when comparing rest. A shorter block can raise both density and volume per minute simply by omitting a set. Match structure first and surface any tradeoff. Give the actual change in reps, load or time. The log cannot establish maximal effort from an unchanged default rating.
- For the [comparison trial](comparisons.md#overview), identify the baseline and recent Sessions before looking at which improved. Keep contemporaneous changes in rest, reps and effort visible. Distinguish an isolated best from a repeated performance. Count distinct Sessions, including any intervening comparable Sessions with lower results in the comparison.
- For a shift from sets of twenty to singles, keep load and rep count together. Look for previous comparable efforts before describing improvement. A heavier single and less total volume can both follow directly from the change of plan.

## 3. Keep the answer short

- Open Progress on Overview. Use the existing period selector, a [colored map](../questions.md#what-should-the-map-show), recent achievements and a brief comparison. Keep these available with Gamification off. Use the current log for these reports, independent of the XP refresh interval.
- Share the [map](../../../../../src/app/progress/muscles/muscle-map/muscle-map.tsx) at the common Progress owner. Label its metric, period and scale. Provide accessible values outside the drawing. Preserve the seven-day [target comparison](../../../../../src/app/progress/muscles/target-comparison.ts) and [weekly targets](../../../../../src/store/weekly-targets.ts) in Muscles.
- Reuse existing period and Movement filters to review past work. Exclude goal entry, saved cycles and maintenance scoring. Show a measured change with its baseline and a link to the detail. For example, "Bench press, 3 x 8 at 100 kg, one minute less rest." If comparisons are weak, show dated results or say what is missing. Never turn a gap into a loss.
- For a new record, check earlier eligible results for that Movement and side, including dates outside the selected period. Identify the record date. If [unexpected wins](../questions.md#which-unexpected-wins-deserve-a-line) appear, keep an unrelated record out of a focused [export](../../2027-01-01-share-progress-reports/README.md).
- Add Gamification to [Settings](../../../../../src/app/settings/settings-screen.tsx). Default to off for new and missing values. Off hides XP, levels, medal navigation, refresh controls and ceremonies, and stops scheduled checks. Leave ordinary training cues and reports intact. Preserve the profile's previous result across toggles.
- When enabled, show lifetime level progress and selected-period XP separately. A single link opens a dedicated Medals screen. Keep its collection off the Overview. Reuse one Refresh action and last successful refresh date on both screens.

## 4. Refresh XP and medals

Use these six categories. Review the [worked comparison rules](comparisons.md) and resolve [qualification and expiry choices](../questions.md#how-should-medals-work) before implementation.

| Medal | Evidence |
| --- | --- |
| Strength | Heavier effective load for the same reps |
| Repetitions | More completed reps at the same load |
| Endurance | Longer hold with the same load |
| Density | Less measured rest for the same work and set structure |
| Persistence | More work in later sets while preserving earlier performance under comparable conditions |
| Consistency | Repeat a previous best across separate training days |

Use [dominance](evidence.md#monthly-medal-trial) for comparable changes. Separate a recorded best from a claim about matched effort. Test the Failed rule with zero reps, a completed single with poor form, a miss after several completed reps and a timed hold. Trial [rolling medals without bonus XP](comparisons.md#rolling-medals).

### One calculation per profile

- Offer one interval for both XP and medals in Settings. Manual, Daily, Weekly and Monthly all allow Refresh at any time. Settle the [initial interval](../questions.md#which-refresh-interval-should-be-the-default). The proposed calendar check runs on the first suitable visit after a boundary. A manual check covers its current interval. Catch up missed intervals with one scan.
- Saving, editing or deleting work updates the live reports. Only a successful manual or scheduled refresh replaces XP, level and medals. Read both the lifetime bar and period credits from that same dated result. A change of date filter can select a different slice of the saved result.
- First launch, import and first visit do not initiate historical scans. Offer Refresh before the first result. Show an unchecked state separately from a verified empty history.
- Recalculate daily XP from the full active profile history through the date of the check. For the rolling medal trial, evaluate the most recent 30 local dates using up to 30 earlier dates for comparison. Skip [hashes and incremental replay](evidence.md#medal-corrections). Use the same calculation for all schedules. Award frequency is independent of refresh frequency.
- Run outside rendering in small batches. Pause during a running set. Combine concurrent requests. Discard work on a profile switch, disabling Gamification or changing inputs mid-scan. A failed read, cancellation or failed write preserves the previous successful result and date.
- Save daily credits, distinct active medals with qualifying dates, rules version and check date together per profile. Derive level and total from daily credits. A restore must be able to rebuild from the log and settings. Remove derived data with its profile.

### Recap

Compare stable award identities immediately before and after a successful refresh. A medal present only in the new collection is earned, even if the lifter earned and lost it earlier. A medal present only in the previous collection has expired or lost its supporting evidence. Retained medals stay quiet, including those with a more recent qualifying date. Keep no separate history of seen or withdrawn medals.

Show changes in one skippable recap after saving. Respect reduced motion and keep celebrations out of active workouts. Reuse the existing [sound switch](../../../../../src/app/settings/settings-screen.tsx) and [audibleCues setting](../../../../../src/store/app-settings.ts). Keep the default silent. Update the English and Russian labels to cover both uses. With sound on, keep workout cues and play guitars and cowbell together for new medals.

## 5. Verify before release

- Test the [worked examples](../README.md#review-examples), different rest and effort, sparse history, contradictory sides, repeated IDs, incomplete bodyweight and timed holds. Changing an unrelated exercise must leave the focused result intact.
- Cover a muscle with several contributing Movements and a change of focus. Reviewing past work must leave Sessions and lifetime XP intact. For any record highlight, try a first lift, tie, missed rep, heavier earlier result outside the visible period and a genuine new best during a different focus.
- Compare the same extra work once, repeatedly and with longer rest. Check for an intervening weaker result, several occurrences in one Session and missing effort. Identical work with easier and harder targets must produce identical measured changes and XP.
- Test Gamification off by default, old settings, explicit opt-in, restore and switching off during refresh. Check report access, recent results, the map, the separate Medals route, back navigation and period XP across date changes. Exercise both English and Russian labels.
- Verify attendance after multiple Sessions on one day, a break, corrections, import, restore and a profile switch. Test zero XP, both sides of each level threshold, increasing costs and crossing multiple levels at once.
- For workload XP, compare holds, bodyweight with assistance, a zero-rep attempt and a high-volume day against singles. Adding a zero share or changing the report period must leave XP unchanged. Check equal factors, mixed factors and removed assignments. Scaling all percentages together must preserve the weighted average. Test no assignments, 100%, 105%, 300% and totals above the cap. The bonus factors should be 1, 1, 1.005, 1.2 and 1.2 respectively. Check that only volume receives the bonus. Exercise a rate correction, missing timing and a split Session on the same date.
- Cover the daily match below, at and above the threshold, medal duplicates, corrections, interrupted writes, profile switches, multiple missed months, year boundaries, late imports and returning on the first of a month. Compare time edits against both adjacent rest intervals. An outlier alone must never rewrite history.
- Verify no scan on first launch, first visit or import. Compare manual, daily, weekly and monthly refreshes after editing a baseline, changing a coefficient, deleting an entire month, moving a workout and changing only notes. Check interval changes and local date boundaries. A manual refresh covers the current interval. For the proposed schedule, the next automatic check waits for a new interval.
- Run the [comparison cases](comparisons.md#regression-cases) against production calculations before release. Verify a new workout, a corrected timestamp and a changed Movement setting leave XP and medals untouched until the next successful refresh. Check that ordinary reports reflect the edit immediately.
- Exercise all six medals. Test renewal, loss of one of two qualifying results and loss of the last result. A change to the work itself may change the level. Medal expiry alone must leave lifetime XP and level untouched. Check a medal through earned, unchanged, withdrawn, earned again and unchanged. Expect exactly two celebrations and no medal credit. Failed reads and retries must never duplicate XP. Check the shared switch off and on, missing and restored preferences, and the complete guitar and cowbell cue.
- Measure a full refresh and repeated taps in the release app with scrolling and transitions on both synthetic history sizes in the [timing trial](evidence.md#monthly-medal-trial). Check the celebration separately, including dismissal, audio off and reduced motion.
- Preserve searches, scroll position and selection across detail navigation. Update [Android checks](../../../../../tests/e2e/flows.ts) that currently assume Muscles opens first. Check all three destinations and the original weekly map.
- Run the [redesign checks](../../../README.md#redesign-checks), including before and after images on disposable Fold7 API 36 profiles at 411 dp and 320 dp with enlarged text. Verify both languages, light and dark themes, empty and partial results, long names and accessible labels.
