# Comparison trial

Try these rules before building the Overview and Medals screens. They identify changes in the log. They cannot measure how much the lifter could have done. The [open choices](../questions.md#how-should-medals-work) include the lifetime of a medal and the comparison thresholds.

## Evidence

- Match Movement, side, tracking mode and loading method (external or bodyweight). Compare different local training dates. Use the actual result. Keep elapsed rest separate from a prescribed rest.
- [Failed](../../../specs/2026-12-31-explain-set-effort.md) does not disqualify completed work. Eight completed reps followed by a miss count as eight. A missed single earns eligible tension XP and supplies no completed rep. For Time mode use measured seconds, even when the stored set also has a rep count.
- Use positive known [effective load](../../../../../src/shared/body-load.ts) and positive completed reps or whole seconds for the record trial. Round kg to six decimals for equality. This deliberately leaves unloaded or unmeasured work out of load comparisons. It does not change the workout, existing reports or XP rules.
- Use the full log for lifetime records and training XP. Keep a dated all-time best even when the corresponding medal expires. Overview reads current training results independently of earned XP.

## Rolling medals

This is a proposal for review. A medal recognizes a recent result. The earning date is the local training date, even when the lifter refreshes much later.

1. For a refresh on date T, consider results from T minus 29 days through T, inclusive. For each result on date D, compare with the 30 preceding local dates, D minus 30 days through D minus one day. Exclude future results. A manual check and a scheduled check on the same date must agree.
2. Read at most 60 calendar dates of medal evidence. Apply the single-set rules and the Density and Persistence comparisons using only the earlier evidence available to that result. Rebuilding after an edit can correct the result. Simply waiting cannot turn an old tie into a new win.
3. Show one active medal per Movement and kind, with the latest qualifying date and its evidence. A new qualifying result renews it. Multiple kinds can coexist. Check the current award identities against the last successful refresh. An unchanged identity stays quiet. An absent medal earned again gets a celebration.
4. A medal lasts through D plus 29 days and is absent on a refresh on D plus 30 unless renewed. Keep the last successful check date visible. A monthly schedule can miss a result in a 31-day gap. Refresh remains available at any time.
5. Trial zero medal XP. Training XP and level depend on the work across the full log. Earned, renewed, withdrawn and expired medals have no effect on either value.

A single moving filter on all evidence has a surprising result. Imagine five reps at 110 kg on day 1, 100 kg on day 2 and 105 kg on day 3. On day 31, removing day 1 makes day 3 look like a new best. Evaluating day 3 against its own earlier dates avoids celebrating a rest day.

## Single-set records

For a medal, compare a set with earlier days in its own lookback. For an all-time record, compare with all earlier days. Reject an award if another set that day or earlier was at least as heavy for at least as many reps or seconds, with one measure strictly greater. For example, 105 kg for five after 110 kg for six cannot earn a new record just because an old five-rep set used 100 kg. Equal results on the same date count once.

| Category | Candidate rule |
| --- | --- |
| Strength | Beat the heaviest earlier load for exactly this rep count. Count the configured share of body weight plus added weight or minus assistance. A change in effective load alone is enough. |
| Repetitions | Beat the most reps previously completed at exactly this effective load. |
| Endurance | Beat the longest hold in whole seconds at exactly this effective load. |
| Consistency | Match the same unbeaten combination of weight and reps or duration on a third distinct training day. A further match renews Consistency while the two earlier qualifying dates are still in range. |

Require an earlier matching result for a new record. The first result is a baseline. A new best can involve greater effort. Include that context. The trial allows both Strength and Repetitions when the same set independently clears both previous records.

## Overview

For each Movement compare the latest visit in the selection with its immediately preceding training date. Skip a direct comparison if either day has multiple occurrences, changing sides, grouped work, interleaving, missing effort, invalid timing, missed reps or an incomplete load. Require matching modes, sides, loading methods and set counts. Use the ordered sets. Sum the positive gaps between one stop and the next start. Do not remove a set just to make two visits match.

- Report more work when no corresponding load or rep count or hold duration falls, at least one rises, no effort rating rises and total rest does not grow. Reverse those checks for less work. Use the same effective load comparison when body weight changes. Keep any claim specific to the load moved for those reps.
- For identical work, report less rest if the total falls by at least ten seconds without higher effort. Report more rest using the reverse rule. Give the actual difference. Longer rest alone cannot establish a loss of ability.
- When the comparison has tradeoffs, state both facts if useful. Otherwise show a dated result or a supported record. For example, "105 kg for two, previously 100 kg for two. Effort moved from Ok to Hard." Never equate missing comparisons with a decline.
- Keep Density for identical work with less rest under the rule above. For Persistence, require the same ordered loads, identical first set, at least one later set with more reps, no rep losses, no higher effort and no extra total rest. Keep individual records available when a full comparison fails.

## Regression cases

An isolated Bun trial exercised 30 comparison fixtures, 17 additional date and load checks, three effective load examples and five refresh transitions. These examples define review expectations for the candidate rules. Port accepted cases into the app tests during implementation.

| Earlier | Later | Expectation |
| --- | --- | --- |
| 100 kg x 8, Failed | 100 kg x 9, Failed | Repetitions, assuming no better result |
| 100 kg x 1, Failed | 105 kg x 1, Failed | Strength |
| 100 kg x 8 | 170 kg x 0 | No completed lift record |
| 80 kg body weight x 8 | 85 kg body weight x 8 | Strength when the effective load increases and the earlier result is the best for eight reps. |
| 10 kg assistance x 8 | Unassisted x 8 at the same body weight | Strength when effective load beats the earlier best |
| 20-second hold | 21 seconds at the same load | Endurance |
| 3 x 8, two 120-second rests | Same work, two 115-second rests | Density at ten seconds saved. At 116 seconds per gap it falls short. |
| 3 x 8 | 2 x 8 with shorter rests | No Density |
| 3 x 8 | 8, 8, 9 at the same load, rest and effort | Persistence and potentially Repetitions. Extra rest removes Persistence. |
| Same best on two dates | A third matching day | Consistency. Three sets on one day cannot do this. |
| An award earned, then retained | Withdrawn, then restored and retained | Two celebrations across five successful refreshes. No medal XP. |

Check a baseline exactly 30 dates before a lift, one 31 dates before it, expiry across a month boundary, an intervening correction, refresh before a future result and the rest-day example above. Run calendar checks across daylight saving transitions. A missing recent baseline leaves the medal unearned.

The prototype used prepared data and synthetic markers for grouped and interleaved work. It has no production persistence, screens or scheduling. Verify the final sequence handling and [Android performance](evidence.md#monthly-medal-trial) with the real app. Keep personal replay results out of the repository.
