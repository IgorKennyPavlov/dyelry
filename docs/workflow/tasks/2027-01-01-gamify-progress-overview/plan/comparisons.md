# Progress comparisons

Use the recorded results to describe what changed. Follow the medal rules below. The [Overview headline](#overview) can highlight changes even when no medal qualifies.

## Evidence

- Match Movement, side, tracking mode and loading method (external or bodyweight). Compare different local training dates. Use the actual result. Keep elapsed rest separate from a prescribed rest.
- [Failed](../../../specs/2026-12-31-explain-set-effort.md) does not disqualify completed work. Eight completed reps followed by a miss count as eight. A missed single earns eligible tension XP and supplies no completed rep. For Time mode use measured seconds, even when the stored set also has a rep count.
- Use positive known [effective load](../../../../../src/shared/body-load.ts) and positive completed reps or whole seconds for load and repetition or duration comparisons. Round kg to six decimals for equality. This deliberately leaves unloaded or unmeasured work out of load comparisons. It does not change the workout, existing reports or XP rules.
- For bodyweight Movements, use the configured fraction of body weight plus added load or minus assistance. A rise in body weight alone can raise the effective load moved for the same reps. No separate change in added load or assistance is required.
- Use the full log for lifetime records and training XP. Keep a dated all-time best even when the corresponding medal expires. Overview reads current training results independently of earned XP.

## Hall of Fame

Give the Hall its own screen beside Medals. Group by Movement, side, tracking mode and loading method using the [same inputs](#evidence). Read current history independently of XP and medal refresh. Records carry no extra XP and never expire.

Keep at most three set records per comparable group. Each record opens the source set with its date, effort and previous best when available. Keep ties accessible without listing every load and rep combination. One set can hold several records.

| Record | Calculation |
| --- | --- |
| Heaviest recorded single | Greatest effective load for exactly one completed rep. Omit when there is no single. Do not estimate a maximum from a multi-rep set. |
| Most volume in one set | Effective kg times completed reps. Rep work only. |
| Most [load exposure](../../../../../src/app/progress/report/workload.ts) in one set | Effective kg times measured seconds times the configured tension fraction. Use this for rep work and timed holds. Show the timer and estimated tension alongside the result. |

Use full Movement load before muscle shares or XP multipliers. Compare exposure before rounding. A long pause can raise the estimate. Show the evidence without assuming continuous effort or automatically correcting the time. Include completed reps marked Failed. A missed attempt with zero completed reps earns no Hall record, even when measured tension earns XP. A timed hold uses duration regardless of the rep field. Missing timing affects only timing-dependent records. Keep the existing [medal comparisons](#single-set-records) separate.

For **All time**, show the standing record in each category. For **Records set in this period**, show the records established during the selected dates. Compare each training day's best with all prior dates for that Movement, including earlier history outside the selection. Distinguish a first observation from a strict improvement. A tie keeps the original date. A later record can replace a standing one without rewriting a past achievement. Rebuild the chain after an edit or deletion.

## Exercise records

For the first hands-on trial, calculate each record within one logged Exercise occurrence. Keep its set order, including warm-ups. Never combine separate entries just because the Movement matches. Show the winning sets with their actual rests and elapsed time when available. Use these three categories for rep work.

- **Most volume** sums effective kg times completed reps for the whole Exercise. A missed attempt contributes zero. Require at least two completed sets and sufficient load and rep data for the total.
- **Best three** takes the largest sum of volume across exactly three consecutive completed sets. Show the three actual results and elapsed time. Never select the best three from scattered positions.
- **Best ten minutes** takes the most volume in two or more consecutive sets whose full timers fit within 600 seconds from first start to last stop. Include rests in the elapsed time. Try each possible starting set. Use actual timestamps, with no rounding, prorating or extrapolation. An exact ten minutes qualifies.

Test ordinary uninterrupted Exercises first. Keep sides and modes separate. Never bridge a missing set, a missed attempt or a change of side for a consecutive record. Require valid, ordered times for the ten-minute test. Reject overlaps, interleaving and grouped sequences for this first timing trial. Missing times leave a known volume intact. Show whole-Exercise kg per minute as context when all timing is valid. Divide total volume by elapsed minutes including rests. A short entry can win on rate alone. See [trial checks](evidence.md#exercise-record-checks).

For timed holds, award one Exercise record for the highest total load exposure. Sum each hold's effective kg times its own measured seconds times its own tension fraction. Exclude rest. Keep the contributing holds visible. A missing load or duration leaves the total incomplete and ineligible for a record. Keep the single-hold exposure record separate. Rep work has only the three Exercise records above.

## Rolling medals

A medal recognizes a recent result. The earning date is the local training date, even when the lifter refreshes much later.

1. For a refresh on date T, consider results from T minus 29 days through T, inclusive. For each result on date D, compare with the 30 preceding local dates, D minus 30 days through D minus one day. Exclude future results. A manual check and a scheduled check on the same date must agree.
2. Read at most 60 calendar dates of medal evidence. Apply the single-set rules and the Density and Persistence comparisons using only the earlier evidence available to that result. Rebuilding after an edit can correct the result. Simply waiting cannot turn an old tie into a new win.
3. Show one active medal per Movement and kind, with the latest qualifying date and its evidence. A new qualifying result renews it. Multiple kinds can coexist. Check the current award identities against the last successful refresh. An unchanged identity stays quiet. An absent medal earned again gets a celebration.
4. A medal lasts through D plus 29 days and is absent on a refresh on D plus 30 unless renewed. Keep the last successful check date visible. A monthly schedule can miss a result in a 31-day gap. Refresh remains available at any time.
5. Medals carry zero XP. Training XP and level depend on the work across the full log. Earned, renewed, withdrawn and expired medals have no effect on either value.

A single moving filter on all evidence has a surprising result. Imagine five reps at 110 kg on day 1, 100 kg on day 2 and 105 kg on day 3. On day 31, removing day 1 makes day 3 look like a new best. Evaluating day 3 against its own earlier dates avoids celebrating a rest day.

## Single-set records

For a medal, compare a set with earlier days in its own lookback. Use the [Hall](#hall-of-fame) for lifetime records. Reject a medal if another set that day or earlier was at least as heavy for at least as many reps or seconds, with one measure strictly greater. For example, 105 kg for five after 110 kg for six cannot earn a new record just because an old five-rep set used 100 kg. Equal results on the same date count once.

| Category | Qualification |
| --- | --- |
| Strength | Beat the heaviest earlier effective load for exactly this rep count. Matching the best counts toward Consistency. |
| Repetitions | Beat the most reps previously completed at exactly this effective load. |
| Endurance | Beat the longest hold in whole seconds at exactly this effective load. |
| Consistency | Match the same unbeaten combination of weight and reps or duration on a third distinct training day. A further match renews Consistency while the two earlier qualifying dates are still in range. |

The first result supplies a baseline. A new best can involve greater effort. Include that context. Evaluate each medal independently. One set can earn both Strength and Repetitions in either of two ways.

1. The set clears both exact comparisons in the table. For example, 105 kg x 8 beats 100 kg x 8 for load and 105 kg x 7 for reps.
2. The set strictly exceeds both the heaviest effective load and the highest rep count across all comparable sets on the preceding 30 dates. The two earlier maxima can come from different sets. No exact match is needed. Require at least one comparable set on an earlier date.

Apply the same-day checks to both paths. Keep the evidence for each medal, including both baselines when they differ. Show the two results together in one recap. The second path applies only to rep work. Timed holds still use the Endurance rule.

## Overview

The headline appears only on the gamified Overview. For each Movement in scope, compare its latest visit with its preceding training date inside the same selected period. Choose the most recent meaningful comparison across eligible Movements. Show both dates and link to the evidence.

A single visit, unchanged work under the same conditions or an unsuitable comparison leaves room for another Movement. Respect the current filters. For example, with a single bench visit and two squat visits showing the same work with less rest, highlight the squat change. With a bench-only filter, omit the headline. Never reach outside the period, substitute an isolated set or reserve blank space. Keep the rest of Overview visible. Use the empty state only for an empty selection.

Leave the [medal lookback](#rolling-medals) independent of the Overview dates. Skip a direct comparison if either day has multiple occurrences, changing sides, grouped work, interleaving, missing effort, invalid timing, missed reps or an incomplete load. Require matching modes, sides, loading methods and set counts. Use the ordered sets. Sum the positive gaps between one stop and the next start. Do not remove a set just to make two visits match.

- Report more work when no corresponding load or rep count or hold duration falls, at least one rises, no effort rating rises and total rest does not grow. Reverse those checks for less work. Use the same effective load comparison when body weight changes. Keep any claim specific to the load moved for those reps.
- For identical work, report less rest if the total falls by at least ten seconds without higher effort. Report more rest using the reverse rule. Give the actual difference. Longer rest alone cannot establish a loss of ability.
- When a tradeoff matters, state both facts together. Skip the comparison if the headline would omit the tradeoff. For example, "105 kg for two, previously 100 kg for two. Effort moved from Ok to Hard." Never equate missing comparisons with a decline.
- Keep Density for identical work with less rest under the rule above. For Persistence, require the same ordered loads, identical first set, at least one later set with more reps, no rep losses, no higher effort and no extra total rest. Keep individual records available when a full comparison fails.

## Regression cases

An isolated Bun trial exercised 30 comparison fixtures, 17 additional date and load checks, three effective load examples and five refresh transitions. A follow-up trial passed 19 checks for individual and paired awards, ties, same-day results and Density. Port these cases into the app tests during implementation.

| Earlier | Later | Expectation |
| --- | --- | --- |
| 100 kg x 8, Failed | 100 kg x 9, Failed | Repetitions, assuming no better result |
| 100 kg x 1, Failed | 105 kg x 1, Failed | Strength |
| 100 kg x 8 and 105 kg x 7 | 105 kg x 8 | Strength and Repetitions from separate exact comparisons |
| 100 kg x 8 only | 105 kg x 9 | Both medals from beating both maxima |
| 110 kg x 5 and 90 kg x 10 | 115 kg x 11 | Both medals even though different sets supplied the maxima |
| 100 kg x 8 and 110 kg x 5 | 105 kg x 9 | Neither medal. No exact match and the earlier 110 kg still stands. |
| No earlier date | 100 kg x 8, then 105 kg x 9 on the same day | Baseline only |
| 100 kg x 8 | 170 kg x 0 | No completed lift record |
| 80 kg body weight x 8 | 85 kg body weight x 8 | Strength when the effective load increases and the earlier result is the best for eight reps. |
| 80 kg body weight at 70% x 8 | 85 kg at 70% x 8 | Compare 56 kg with 59.5 kg. The increase is 3.5 kg. |
| 80 kg body weight plus 5 kg x 8 | 85 kg unassisted x 8 | Equal effective load at 100%. A tie can count toward Consistency only. |
| 10 kg assistance x 8 | Unassisted x 8 at the same body weight | Strength when effective load beats the earlier best |
| 20-second hold | 21 seconds at the same load | Endurance |
| 3 x 8, two 120-second rests | Same work, two 115-second rests | Density at ten seconds saved. At 116 seconds per gap it falls short. |
| 3 x 8 | 2 x 8 with shorter rests | No Density |
| 3 x 8 | 8, 8, 9 at the same load, rest and effort | Persistence and potentially Repetitions. Extra rest removes Persistence. |
| Same best on two dates | A third matching day | Consistency. Three sets on one day cannot do this. |
| Same best on three recent dates | A fourth matching day | Renew Consistency quietly. No Strength or Repetitions for a tie. |
| A medal earned on day 1 | Qualify again on day 20 | Renew quietly. Keep it through day 49. Remove it on a day 50 refresh if there is no further renewal. |
| An award earned, then retained | Withdrawn, then restored and retained | Two celebrations across five successful refreshes. No medal XP. |

Check a baseline exactly 30 dates before a lift, one 31 dates before it, expiry across a month boundary, an intervening correction, refresh before a future result and the rest-day example above. Run calendar checks across daylight saving transitions. A missing recent baseline leaves the medal unearned.

The prototype used prepared data and synthetic markers for grouped and interleaved work. It has no production persistence, screens or scheduling. Verify the final sequence handling and [Android performance](evidence.md#monthly-medal-trial) with the real app. Keep personal replay results out of the repository.
