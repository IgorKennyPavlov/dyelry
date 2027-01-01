# Progress comparisons

Use the recorded results to describe what changed. Follow the medal rules below. The [Overview headline](../questions.md#what-should-the-headline-say) can highlight changes even when no medal qualifies.

## Evidence

- Match Movement, side, tracking mode and loading method (external or bodyweight). Compare different local training dates. Use the actual result. Keep elapsed rest separate from a prescribed rest.
- [Failed](../../../specs/2026-12-31-explain-set-effort.md) does not disqualify completed work. Eight completed reps followed by a miss count as eight. A missed single earns eligible tension XP and supplies no completed rep. For Time mode use measured seconds, even when the stored set also has a rep count.
- Use positive known [effective load](../../../../../src/shared/body-load.ts) and positive completed reps or whole seconds for load and repetition or duration comparisons. Round kg to six decimals for equality. This deliberately leaves unloaded or unmeasured work out of load comparisons. It does not change the workout, existing reports or XP rules.
- For bodyweight Movements, use the configured fraction of body weight plus added load or minus assistance. A rise in body weight alone can raise the effective load moved for the same reps. No separate change in added load or assistance is required.
- Use the full log for lifetime records and training XP. Keep a dated all-time best even when the corresponding medal expires. Overview reads current training results independently of earned XP.

## Hall of Fame trial

Give every Movement a record list. Group by side, tracking mode and loading method using the [same inputs](#evidence). Keep the actual set, date, effort and link to the Session. Recompute from current history when opened, independently of Refresh. A record carries no extra XP and has no expiry.

**Which sets still stand?** For reps, keep each pair of effective load and completed reps for which no other set matched or exceeded both and surpassed at least one. For holds, use load and measured seconds together. Sort by descending load and then descending reps or seconds. Keep a row only if it exceeds the best count or duration already seen. Group identical performances, with the first date and repeat count. Keep the supporting sets available.

For example, 115 kg x 1, 110 kg x 6 and 95 kg x 10 all stand. A set of 105 kg x 5 drops out because 110 kg x 6 beats it both ways. A new 110 kg x 7 replaces the six without touching the single or the ten. Show a best recorded single only for an actual set of one. If a heavier double beats that single, keep the single in the detail and show the double as the heaviest completed lift. Do not estimate a one-rep maximum.

**Which sets stand out for other reasons?** Evaluate these independently across all eligible sets before filtering the list. A set can win several distinctions. Show it once with every reason. Keep co-holders accessible.

- Most volume in one set equals effective kg times completed reps. This applies only to rep work.
- Most [load exposure](../../../../../src/app/progress/report/workload.ts) in one set equals effective kg times measured set seconds times the configured tension fraction. Use the full Movement load before any muscle attribution or XP multipliers. Keep full precision until display. Show the timer and estimated tension seconds, especially for rep sets with pauses. Trial this for both modes. A recorded exposure cannot establish continuous effort.
- Include completed work marked Failed. Exclude missed attempts with zero reps from the Hall, including its exposure record. Keep their ordinary tension and eligible XP. A hold uses time even if its stored rep count is zero. Missing timing disqualifies only measures that require it.

**When was the record set?** Try All time for today's standing records. For selected dates, try "Records set in this period". Evaluate each training date against its own earlier history, including dates before the period. Group same-day results before comparison. Show new unbeaten pairs, and strict increases in best single, volume or exposure. Count repeat performances on separate training dates. A tie adds a repeat. Label the first observed baseline separately. Later performances can replace a standing record while leaving its original achievement in that period. A correction to earlier evidence can change both views. Filtering to a Movement selects its records without changing their qualifying history.

## Rolling medals

A medal recognizes a recent result. The earning date is the local training date, even when the lifter refreshes much later.

1. For a refresh on date T, consider results from T minus 29 days through T, inclusive. For each result on date D, compare with the 30 preceding local dates, D minus 30 days through D minus one day. Exclude future results. A manual check and a scheduled check on the same date must agree.
2. Read at most 60 calendar dates of medal evidence. Apply the single-set rules and the Density and Persistence comparisons using only the earlier evidence available to that result. Rebuilding after an edit can correct the result. Simply waiting cannot turn an old tie into a new win.
3. Show one active medal per Movement and kind, with the latest qualifying date and its evidence. A new qualifying result renews it. Multiple kinds can coexist. Check the current award identities against the last successful refresh. An unchanged identity stays quiet. An absent medal earned again gets a celebration.
4. A medal lasts through D plus 29 days and is absent on a refresh on D plus 30 unless renewed. Keep the last successful check date visible. A monthly schedule can miss a result in a 31-day gap. Refresh remains available at any time.
5. Medals carry zero XP. Training XP and level depend on the work across the full log. Earned, renewed, withdrawn and expired medals have no effect on either value.

A single moving filter on all evidence has a surprising result. Imagine five reps at 110 kg on day 1, 100 kg on day 2 and 105 kg on day 3. On day 31, removing day 1 makes day 3 look like a new best. Evaluating day 3 against its own earlier dates avoids celebrating a rest day.

## Single-set records

For a medal, compare a set with earlier days in its own lookback. Use the [Hall trial](#hall-of-fame-trial) for lifetime records. Reject a medal if another set that day or earlier was at least as heavy for at least as many reps or seconds, with one measure strictly greater. For example, 105 kg for five after 110 kg for six cannot earn a new record just because an old five-rep set used 100 kg. Equal results on the same date count once.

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

Choose headline results from the selected dates and filters. For the [headline trial](../questions.md#what-should-the-headline-say), compare the latest visit for each Movement with its preceding training date inside the same selection. If there is only one date, show the observed result. Leave the [medal lookback](#rolling-medals) independent of the Overview dates. Skip a direct comparison if either day has multiple occurrences, changing sides, grouped work, interleaving, missing effort, invalid timing, missed reps or an incomplete load. Require matching modes, sides, loading methods and set counts. Use the ordered sets. Sum the positive gaps between one stop and the next start. Do not remove a set just to make two visits match.

- Report more work when no corresponding load or rep count or hold duration falls, at least one rises, no effort rating rises and total rest does not grow. Reverse those checks for less work. Use the same effective load comparison when body weight changes. Keep any claim specific to the load moved for those reps.
- For identical work, report less rest if the total falls by at least ten seconds without higher effort. Report more rest using the reverse rule. Give the actual difference. Longer rest alone cannot establish a loss of ability.
- When the comparison has tradeoffs, state both facts if useful. Otherwise show a dated result or a supported record. For example, "105 kg for two, previously 100 kg for two. Effort moved from Ok to Hard." Never equate missing comparisons with a decline.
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
