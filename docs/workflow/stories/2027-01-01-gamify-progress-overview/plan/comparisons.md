# Comparison trial

Try these rules before building the Overview and Medals screens. They identify changes in the log. They cannot measure how much the lifter could have done. The [open choices](../questions.md#how-should-medals-work) include thresholds and how to treat changes in body weight.

## Evidence

- Match Movement, side, tracking mode and loading method (external or bodyweight). Compare different local training dates. Use the actual result. Keep elapsed rest separate from a prescribed rest.
- [Failed](../../../specs/2026-12-31-explain-set-effort.md) does not disqualify completed work. Eight completed reps followed by a miss count as eight. A missed single earns eligible tension XP and supplies no completed rep. For Time mode use measured seconds, even when the stored set also has a rep count.
- Use positive known [effective load](../../../../../src/shared/body-load.ts) and positive completed reps or whole seconds for the record trial. Round kg to six decimals for equality. This deliberately leaves unloaded or unmeasured work out of load comparisons. It does not change the workout, existing reports or XP rules.
- A scheduled refresh and a manual one use the same full history, including earlier baselines outside the period selected in Progress. The Overview reads current training results independently of earned XP.

## Single-set records

Compare a set with earlier days. Reject an award if another set that day or earlier was at least as heavy for at least as many reps or seconds, with one measure strictly greater. For example, 105 kg for five after 110 kg for six cannot earn a new record just because an old five-rep set used 100 kg. Equal results on the same date count once.

| Category | Candidate rule |
| --- | --- |
| Strength | Beat the heaviest earlier load for exactly this rep count. For bodyweight work also beat the highest earlier external adjustment at that count. Assistance is negative, unassisted is zero and added load is positive. |
| Repetitions | Beat the most reps previously completed at exactly this effective load. |
| Endurance | Beat the longest hold in whole seconds at exactly this effective load. |
| Consistency | Match the same unbeaten combination of weight and reps or duration on a third distinct training day. A fourth identical day earns no repeat bonus. |

Require an earlier matching result for a new record. The first result is a baseline. A new best can involve greater effort. Include that context. The trial allows both Strength and Repetitions when the same set independently clears both previous records.

## Overview

For each Movement compare the latest visit in the selection with its immediately preceding training date. Skip a direct comparison if either day has multiple occurrences, changing sides, grouped work, interleaving, missing effort, invalid timing, missed reps or an incomplete load. Require matching modes, sides, loading methods and set counts. Use the ordered sets. Sum the positive gaps between one stop and the next start. Do not remove a set just to make two visits match.

- Report more work when no corresponding load or rep count or hold duration falls, at least one rises, no effort rating rises and total rest does not grow. Reverse those checks for less work. Treat a bodyweight change with unchanged external adjustment as ambiguous.
- For identical work, report less rest if the total falls by at least ten seconds without higher effort. Report more rest using the reverse rule. Give the actual difference. Longer rest alone cannot establish a loss of ability.
- When the comparison has tradeoffs, state both facts if useful. Otherwise show a dated result or a supported record. For example, "105 kg for two, previously 100 kg for two. Effort moved from Ok to Hard." Never equate missing comparisons with a decline.
- Keep Density for identical work with less rest under the rule above. For Persistence, require the same ordered loads, identical first set, at least one later set with more reps, no rep losses, no higher effort and no extra total rest. Keep individual records available when a full comparison fails.

## Regression cases

An isolated Bun trial exercised 30 synthetic cases and five refresh transitions. These examples define review expectations for the candidate rules. Port accepted cases into the app tests during implementation.

| Earlier | Later | Expectation |
| --- | --- | --- |
| 100 kg x 8, Failed | 100 kg x 9, Failed | Repetitions, assuming no better result |
| 100 kg x 1, Failed | 105 kg x 1, Failed | Strength |
| 100 kg x 8 | 170 kg x 0 | No completed lift record |
| 80 kg body weight x 8 | 85 kg body weight x 8 | Effective load increased. External adjustment stayed at zero. No Strength medal. |
| 10 kg assistance x 8 | Unassisted x 8 at the same body weight | Strength if both conditions hold |
| 20-second hold | 21 seconds at the same load | Endurance |
| 3 x 8, two 120-second rests | Same work, two 115-second rests | Density at ten seconds saved. At 116 seconds per gap it falls short. |
| 3 x 8 | 2 x 8 with shorter rests | No Density |
| 3 x 8 | 8, 8, 9 at the same load, rest and effort | Persistence and potentially Repetitions. Extra rest removes Persistence. |
| Same best on two dates | A third matching day | Consistency. Three sets on one day cannot do this. |
| An award earned, then retained | Withdrawn, then restored and retained | Two celebrations across five successful refreshes. One final bonus. |

The trial counted one award per Movement, category and calendar month, regardless of side or refresh frequency. The first qualifying date supplied the credit. Multiple categories could coexist. These are balancing proposals. Review them before implementation.

The prototype used prepared data and synthetic markers for grouped and interleaved work. It has no production persistence, screens or scheduling. Verify the final sequence handling and [Android performance](evidence.md#monthly-medal-trial) with the real app. Keep personal replay results out of the repository.
