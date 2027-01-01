# Build the Progress overview

## 1. Calculate experience from the active profile

Use one versioned set of XP rules. Keep the coefficients, caps and level costs together so they can be adjusted after playtesting. Apply current Movement settings and rules to the whole profile on the next [successful refresh](#4-refresh-xp-and-medals). Explain the effect of a Movement edit before saving. Include the calculation version in [shared reports](../../2027-01-01-share-progress-reports/plan/implementation.md).

### Credit recorded work

Count each recorded set once before [muscle and side allocation](../../../../../src/app/progress/report/workload.ts). Include imported and earlier history. Exclude plans, running timers and rest. The same work earns the same credit regardless of the prescription.

- **Volume** earns 1 XP per effective kilogram per completed rep, multiplied by the Movement factor below. Use [effective load](../../../../../src/shared/body-load.ts). Timed holds and missed attempts with zero completed reps earn no volume XP.
- **Tension** earns 10 XP per estimated second in either tracking mode. Multiply the measured duration by the configured tension fraction. This includes measured time on missed attempts.
- **Partial records** earn each contribution that has enough data. A recorded set without a usable duration can still earn volume XP. A set without a known load can still earn tension XP. Keep unavailable values distinct from recorded zeros. Never invent a missing input.

For the [Movement factor](evidence.md#muscle-weighting-trial), use [0.15 for calves](evidence.md#calf-balance-check). Keep every other muscle at 1. Let S be the sum of positive muscle assignments in percentage points. Ignore missing and zero assignments. Use a factor of 1 when S is zero.

1. Compute the weighted mean by multiplying each assignment by its coefficient, summing the products and dividing by S.
2. Multiply the mean by `1 + min(0.2, max(0, S - 100) / 1000)`. Each ten percentage points above 100 adds 1% to the bonus, up to 20%.
3. Apply the factor once to volume XP. Leave tension XP, recorded loads, workload reports and performance comparisons unchanged.

### Match the first 2,500 XP each day

Sum volume and tension XP across all Sessions on the same local training date. If the base is B, the day earns `B + min(B, 2500)`. This match is the entire attendance reward. There is no flat award or streak penalty. Preserve fractional credit through the calculation and round only for display.

For example, 800 base XP earns 1,600 XP. Two Sessions worth 1,500 base XP each on the same date earn 5,500 XP together. On separate dates they earn 6,000 XP. Keep credits by date so the selected period can sum its own XP.

### Derive the level from lifetime XP

Start at level 1 with zero XP. Moving from level L to the next costs `50000 + 2500 * (L - 1)` XP. Carry excess XP forward across every threshold and show the amount remaining. At 50,000 lifetime XP the lifter reaches level 2. At 102,500 they reach level 3. At 103,000 they have 500 of the 55,000 XP needed for level 4.

Only training XP and the daily match contribute to lifetime XP. Time away, changing the report period and medal expiry leave it intact.

## 2. Establish the evidence

- Extend [Progress](../../../../../src/app/progress/progress-screen.tsx) with an Overview sibling beside Muscles and Exercises only when Gamification is enabled. Keep the training data with the [provider](../../../../../src/app/progress/progress-provider.tsx). Reuse [local date ranges](../../../../../src/app/progress/period/period.ts) across DST. Preserve the shared period of the two existing reports.
- Put pure comparison helpers under the Overview owner. Read recorded Sessions and Movement settings from the active profile. Reuse [effective load](../../../../../src/shared/body-load.ts) and [completed time](../../../../../src/shared/helpers.ts). Key contributing sets by Session, Exercise occurrence and set ID. Never count plans, running timers or missing results as completed lifts.
- Return per-movement evidence with separate side readings, reasons a value was omitted and references to contributing sets. Use actual intervening timestamps within the Session. Interleaved work, unresolved timing and sequence transitions need explicit coverage. Never treat prescribed rest as measured rest.
- [Effort](../../../specs/2026-12-31-explain-set-effort.md) applies to a whole set. Failed can mean a subsequent miss or a breakdown in technique. Completed work marked Failed remains eligible for records, XP and medals. Never subtract a rep or infer clean form. A zero-rep attempt earns tension XP when measured and contributes no volume XP, Max weight or completed-rep record. Keep its recorded time under the existing [Tension rules](../../../specs/2026-12-07-track-tension-time.md#progress-metrics). Compare rep work with rep work and holds with holds. Show unavailable changes for missing or zero baselines.
- For a muscle focus, use [workload contributors](../../../../../src/app/progress/report/workload.ts) to find relevant Movements. Use the focus to select evidence and keep comparisons within a Movement. One set can contribute to several muscles. A workload share cannot tell us why someone trained or how their physique changed.
- Describe the load and work completed, the conditions and how often the lifter repeated it. Avoid inferring muscle growth, tolerance or recovery from volume alone. Omit physique tracking.
- Follow the [bench example](evidence.md#bench-example) when comparing rest. A shorter block can raise both density and volume per minute simply by omitting a set. Match structure first and surface any tradeoff. Give the actual change in reps, load or time. The log cannot establish maximal effort from an unchanged default rating.
- For the [comparison trial](comparisons.md#overview), identify the baseline and recent Sessions before looking at which improved. Keep contemporaneous changes in rest, reps and effort visible. Distinguish an isolated best from a repeated performance. Count distinct Sessions, including any intervening comparable Sessions with lower results in the comparison.
- For a shift from sets of twenty to singles, keep load and rep count together. Look for previous comparable efforts before describing improvement. A heavier single and less total volume can both follow directly from the change of plan.

## 3. Keep the answer short

- Open Progress on Muscles by default. With Gamification enabled, open on Overview. Use the existing [period selector](../../../../../src/app/progress/period/period-selector.tsx) for 7, 30 or 90 days, All time and custom dates. Use that selection and the active filters for the [map](#workload-and-xp-maps), [optional headline](comparisons.md#overview) and records set during the period. Changing the period must never trigger a refresh or move the medal window.
- Keep Muscles and Exercises live in both modes. When enabled, calculate the optional Overview headline from live results in the selection. Any display of XP must use the last successful refresh, labeled with its date. Distinguish an unchecked period from zero earned XP.
- Reuse [one map](#workload-and-xp-maps) for workload and XP. [Remove weekly targets](#retire-weekly-muscle-targets) for every period.
- Reuse existing period and Movement filters to review past work. Exclude goal entry, saved cycles and maintenance scoring. Show a measured change with its baseline and a link to the detail. For example, "Bench press, 3 x 8 at 100 kg, one minute less rest." If one Movement lacks a meaningful change, consider the others within the filters. Omit the whole headline when none qualify. Never turn a gap into a loss.
- Open the dedicated [Hall of Fame](comparisons.md#hall-of-fame) beside Medals. Keep the three set records separate from [Exercise records](comparisons.md#exercise-records). Open a result to inspect its source, date, effort and previous achievement. Evaluate the qualifying history before applying the display dates. Keep ordinary period bests in the existing reports. Keep unrelated records out of the focused view and [export](../../2027-01-01-share-progress-reports/README.md).
- Add Gamification to [Settings](../../../../../src/app/settings/settings-screen.tsx). Default to off for new and missing values. With Gamification off, exclude Overview from navigation and rendering, skip its headline calculation and stop scheduled checks. Hide the Hall, XP, levels, medal navigation, refresh controls and ceremonies. When disabling from a game view, fall back to Muscles and clear hidden destinations from Back navigation. Preserve the selected period and workload metric. Leave ordinary training cues and reports intact. Preserve the profile's previous result across toggles.
- When enabled, show lifetime level progress and selected-period XP separately. A single link opens a dedicated Medals screen. Keep its collection off the Overview. Reuse one Refresh action and last successful refresh date on both screens.

### Workload and XP maps

- Share the [front and back figure](../../../../../src/app/progress/muscles/muscle-map/muscle-map.tsx) at the common Progress owner. Use one color that gets stronger as the value approaches the largest available reading in the selection. Use the same scale across both views and sides. Show the metric, dates, units and maximum. Distinguish unavailable readings from zero and handle an all-zero selection. Preserve tap-through and accessible rows with values. Changing dates can change the scale.
- In Muscles, the map and rows always follow the same selected metric and period. Toggling Gamification must preserve that selection. Use the live [workload](../../../../../src/app/progress/report/workload.ts) for Sets, Volume, Tension and Load exposure. Extend [muscle summaries](../../../../../src/app/progress/muscles/muscle-summary.ts) and the [selector](../../../../../src/app/progress/report/metric.ts) to surface [Load exposure](../../../../../src/app/progress/muscles/muscle-detail/load-exposure.tsx) in kg·s. Keep the existing treatment of assignments, sides and missing values. Use the same set count for both halves where the report has one value. Keep exercise maxima and rest in the Movement reports.
- Remove the status legend and target colors. Keep the workload scale and values visible in the seven-day view.
- Overview shows the XP distribution for the selected period. Offer Refresh before the first result. The workload map stays in Muscles.

### Split XP across muscles

Use positive muscle assignments as relative weights so a set's XP counts once even when the assignments total over 100%. Leave the independent percentages in workload reports unchanged. Adding a muscle redistributes credit on the next refresh.

- Divide each positive assignment by the sum of positive assignments. A single positive assignment receives the entire set credit even at 10%. With none, put the whole credit under Unassigned, including its share of the daily match.
- Split raw volume by those proportions. Apply the muscle coefficient and the shared capped bonus factor once to each share. This produces the same total as the [Movement factor](#credit-recorded-work). Never apply the factor again. Split tension XP by the original proportions without a coefficient.
- Allocate the daily match in proportion to each contribution to that day's base XP. A zero base earns no match. Check the [worked examples](evidence.md#trial-checks-for-the-maps-and-records).
- Store the dated split with the refreshed credit. Sum before rounding. Give each muscle one XP total, even when both halves display it. Filtering selects existing contributions and never recomputes the daily match. Label the last check. Changes to assignments affect the live workload immediately and XP on the next successful refresh.

### Retire weekly muscle targets

Keep seven-day totals, weekly averages, program and template prescriptions, set targets and timer cues. Weekly muscle ranges are the only data in [profile preferences](../../../../../src/store/weekly-targets.ts). Retire that collection with the feature. Keep app-wide settings independent.

- Remove the range editor, comparisons, status labels, translations and related controls from Muscles. Remove target state and writes from [profiles](../../../../../src/store/users-store.ts) and the preferences read and error path at [startup](../../../../../src/shared/hooks/use-hydrated.ts).
- Remove the collection from [profile stores](../../../../../src/store/keys.ts), new exports, [import](../../../../../src/store/backup.ts), [restore](../../../../../src/store/restore.ts), recovery and Manage data. Keep strict validation of supported collection names. A backup containing the retired key fails validation. Do not ship a migration, alias, version fallback or exception to skip the key.
- If a personal portable backup needs conversion, preserve the original and create a separate copy outside the app and repository. Omit only the retired collection. Validate every retained collection and compare the values with the original. An export containing only preferences has no remaining data to restore. Do not scan for or delete old files on launch.
- Update profile, backup and recovery tests and the affected specs. Replace target-based fixtures with supported data so isolation, cancellation, raw recovery, malformed input and atomic restore remain covered. Check a supported backup, a mixed file containing the retired key and a file containing only that key. Rejection must leave current data unchanged.

## 4. Refresh XP and medals

Evaluate all six categories independently. Use the [single-set rules](comparisons.md#single-set-records) for individual records and the [workout comparisons](comparisons.md#overview) for Density and Persistence.

| Medal | Evidence |
| --- | --- |
| Strength | Heavier effective load for the same reps |
| Repetitions | More completed reps at the same load |
| Endurance | Longer hold with the same load |
| Density | At least ten seconds less total rest for identical work and set structure, with no higher effort |
| Persistence | More work in later sets while preserving earlier performance under comparable conditions |
| Consistency | Match the same unbeaten result on a third distinct training day, with both earlier days in the lookback |

Award both Strength and Repetitions when a set clears both exact comparisons or beats both prior maxima for the Movement and side. Retain the supporting records for each award. Group both wins in one recap. An active medal can renew quietly while a new one in the pair gets a celebration.

Use [dominance](evidence.md#monthly-medal-trial) for comparable changes. Separate a recorded best from a claim about matched effort. Test the Failed rule with zero reps, a completed single with poor form, a miss after several completed reps and a timed hold. Apply the [rolling medal rules](comparisons.md#rolling-medals). Changes in body weight count through the configured effective load, even when added load and assistance stay the same.

### One calculation per profile

- Offer one interval for both XP and medals in Settings. Manual, Daily, Weekly and Monthly all allow Refresh at any time. Default to Manual for new and missing settings. Manual never schedules a refresh. After the first successful refresh, an optional calendar check runs on the first suitable visit after a boundary. A manual check covers its current interval. Catch up missed intervals with one scan.
- Saving, editing or deleting work updates the live reports. Only a successful manual or scheduled refresh replaces XP, level and medals. Read both the lifetime bar and period credits from that same dated result. A change of date filter can select a different slice of the saved result.
- First launch, import and first visit do not initiate historical scans. Offer Refresh before the first result. Show an unchecked state separately from a verified empty history.
- Recalculate daily XP from the full active profile history through the date of the check. For medals, evaluate lifts on the most recent 30 local dates. Compare each lift with the 30 local dates immediately before that lift. This requires at most 60 dates of evidence. Skip [hashes and incremental replay](evidence.md#medal-corrections). Use the same calculation for all schedules. A late refresh can miss a medal that has already expired. Always show the date it was earned when displaying an active medal.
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
- Verify the daily match after multiple Sessions on one day, a break, corrections, import, restore and a profile switch. Check 0, 2,499, 2,500 and 2,501 base XP give 0, 4,998, 5,000 and 5,001 XP respectively.
- Test level 1 at zero, both sides of each threshold, exact equality and fractional carry across multiple levels. Check a refresh after a change in rules against a fresh calculation on the same history. Repeating the refresh must leave totals unchanged.
- For workload XP, compare holds, bodyweight with assistance, a zero-rep attempt and a high-volume day against singles. Adding a zero share or changing the report period must leave XP unchanged. Check equal factors, mixed factors and removed assignments. Scaling all percentages together must preserve the weighted average. Test no assignments, 100%, 105%, 300% and totals above the cap. The bonus factors should be 1, 1, 1.005, 1.2 and 1.2 respectively. Check that only volume receives the bonus. Exercise a rate correction, missing timing and a split Session on the same date.
- Cover medal duplicates, corrections, interrupted writes, profile switches, multiple missed months, year boundaries, late imports and returning on the first of a month. Compare time edits against both adjacent rest intervals. An outlier alone must never rewrite history.
- Verify no scan on first launch, first visit or import. Compare manual, daily, weekly and monthly refreshes after editing a baseline, changing a coefficient, deleting an entire month, moving a workout and changing only notes. Check interval changes and local date boundaries. A manual refresh covers the current interval. Verify Manual stays idle across boundaries and an enabled schedule waits for the next interval.
- Run the [comparison cases](comparisons.md#regression-cases) against production calculations before release. Verify a new workout, a corrected timestamp and a changed Movement setting leave XP and medals untouched until the next successful refresh. Check that ordinary reports reflect the edit immediately.
- Verify a new best from body weight alone, an equal effective load after a change in assistance and an increase at a partial bodyweight rate. Check that a rest day cannot turn a previous tie into a new win when an earlier record ages out.
- Check both ways of earning two medals with one set. Verify the two baselines, a single recap and zero medal XP. Test an earlier higher load that rules out a double win, a same-day tie and a refresh where only one kind is new. Check Density at nine and ten seconds saved and Consistency on days two, three and four of matching an unbeaten result.
- Exercise all six medals. Test renewal, loss of one of two qualifying results and loss of the last result. A change to the work itself may change the level. Medal expiry alone must leave lifetime XP and level untouched. Check a medal through earned, unchanged, withdrawn, earned again and unchanged. Expect exactly two celebrations and no medal credit. Failed reads and retries must never duplicate XP. Check the shared switch off and on, missing and restored preferences, and the complete guitar and cowbell cue.
- Measure a full refresh and repeated taps in the release app with scrolling and transitions on both synthetic history sizes in the [timing trial](evidence.md#monthly-medal-trial). Check the celebration separately, including dismissal, audio off and reduced motion.
- Switch between a past period and All time. Check the map, headline, record dates and sharing scope. Check that a meaningful comparison for another Movement can appear within the selection. Verify no headline or placeholder for a single visit, unchanged results or no qualifying pair. Test an empty selection, a past best below an earlier record, a later lift that replaces a standing record, a tie, multiple reasons for the same set and deletion of a record holder. Verify the link to the previous result. A heavier double cannot replace a recorded single. Check a Movement with no single, a hold and a long paused rep set. Check the Hall independently of the medal window.
- For Exercise records, verify [consecutive sets and window boundaries](evidence.md#exercise-record-checks), warm-ups, repeated Exercise names, missing timestamps, unilateral and grouped work. Reconstruct each record from the exact source sets. Use holds with different effective loads, long rest, incomplete inputs and a changed tension percentage. Verify the Exercise total and the best single hold independently.
- Test all four live map metrics for seven days, custom dates, All time, empty results and unequal sides. Verify color and accessible values match the report. Select Volume, toggle Gamification both ways and check the selected metric, map and numbers in Muscles remain unchanged. Check that target controls and statuses are gone and the seven-day report still works. Exercise [XP reconciliation](evidence.md#trial-checks-for-the-maps-and-records) with bilateral work, Unassigned, multiple Sessions, filters and a period beyond the last XP refresh. Sum all muscle credits plus Unassigned before rounding and compare to period XP.
- Preserve searches, scroll position and selection across detail navigation. Keep [Android coverage](../../../../../tests/e2e/flows.ts) for Muscles opening first by default. Verify only Muscles and Exercises are reachable with Gamification off. Enable it and check the Overview default, all three destinations, the Hall and Medals. Disable it and verify Back cannot expose hidden views.
- Run the [redesign checks](../../../README.md#redesign-checks), including before and after images on disposable Fold7 API 36 profiles at 411 dp and 320 dp with enlarged text. Verify both languages, light and dark themes, empty and partial results, long names and accessible labels.
