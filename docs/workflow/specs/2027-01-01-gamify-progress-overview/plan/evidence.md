# What can a workout log tell us about progress?

The strongest use of this log is a comparison with the same lifter doing the same Movement. The studies below distinguish training performed, the immediate response to it and changes in performance over time. I found no validated coefficient that combines all three into a goal-independent rating across arbitrary workouts. This is a targeted literature review. The proposed app rules and XP weights are design choices.

## Two ways to use the rest timer

**Exercise density.** [Marston et al.](https://www.nature.com/articles/s41598-017-05953-2) divided volume load (the sum of load times completed reps) by the sum of inter-set rest in seconds. They also tested a version based on mechanical work, which requires displacement data. In 20 participants performing two different protocols, the density measures were moderately associated with the acute change in blood lactate. That study did not test whether a change in density predicts long-term progress.

**Training efficiency.** [Weakley et al.](https://link.springer.com/article/10.1007/s00421-017-3680-3) divided volume load by elapsed training minutes. They studied traditional sets, supersets and tri-sets with matched volume in 14 male rugby players. This answers how much lifting fit into the time available. Changing the arrangement alone can change the answer.

### Bench example

Apply the two session measures to one uninterrupted exercise as a design experiment. Use 100 kg, eight reps per set, 30 seconds per set and the same reported effort. Count only the gaps between sets. Elapsed time runs from the first start to the final stop.

| Sets | Each rest | Volume load | Total rest | Elapsed | Density per rest second | Volume load per minute |
| --- | --- | --- | --- | --- | --- | --- |
| 3 | 150 s | 2,400 kg | 300 s | 6:30 | 8.00 | 369.2 |
| 3 | 120 s | 2,400 kg | 240 s | 5:30 | 10.00 | 436.4 |
| 2 | 150 s | 1,600 kg | 150 s | 3:30 | 10.67 | 457.1 |

The middle row saves a minute. Rest falls 20%, density rises 25% and throughput rises 18.2%. All three describe the same change. The last row wins both ratios despite a third less lifting. The useful headline is "Same 3 x 8 at 100 kg, one minute less rest." A shorter rest prescription alone establishes nothing about actual strength gains. [Review of randomized trials on rest intervals](https://www.frontiersin.org/journals/physiology/articles/10.3389/fphys.2026.2032957/full)

A synthetic check with the existing [workload report](../../../../../src/app/progress/report/workload.ts), effective load and completed set duration helpers reproduced the 60-second saving in the first two rows. A short comparison in Bun withheld the rest claim for a dropped set, fewer reps, different effort or overlapping times. The check used one uninterrupted Movement. Interleaved work still needs separate coverage.

## What else fits our data?

- **Repeated sets.** [Ribeiro et al.](https://johk.pl/wp-content/uploads/2023/03/10.2478_hukin-2014-0071.pdf) tested bench press and arm curls before and after 16 weeks. They used four sets to voluntary exhaustion at 80% of current 1RM with two-minute rests. They tracked total reps and the percentage drop in load times reps from set one to set four. With constant load, 8/7/6/4 gives a 50% drop. At 8/8/7/6 it is 25%. Deliberately stopping at four sets of five also gives a zero drop. For ordinary logs, show the actual rep sequence and total. Reserve fatigue claims for a standardized test.
- **Strength.** A [meta-regression of 7,289 people](https://link.springer.com/article/10.1007/s40279-023-01937-7) found variation across lifters and exercises in reps to failure at a percentage of maximum. [Reynolds et al.](https://pubmed.ncbi.nlm.nih.gov/16937972/) tested repetition maxima on bench and leg press. An ordinary set of eight can end well before a maximum. Start with observed best loads for comparable reps, effort and side. Keep singles and sets of twenty distinct.
- **Real app data.** A [StrengthLog study of 31,321 lift-specific breaks](https://journals.sagepub.com/doi/10.1177/17479541261519336) used estimated one-rep maxima from working sets of 1-10 reps on four lifts. The researchers excluded special sets and acknowledged that choosing easier work after a break could resemble strength loss. A [review of direct 1RM tests](https://link.springer.com/article/10.1186/s40798-020-00260-z) also found test-to-test variation. Show a best immediately and distinguish it from repeated performances. No universal change threshold follows from these studies.
- **Muscles.** In [67 studies analyzed by Pelland et al.](https://pubmed.ncbi.nlm.nih.gov/41343037/), counting indirect sets as half a set fit the group-level dose-response data better than counting them fully or ignoring them. This concerns training exposure. It cannot assign half a pull-up performance change to the biceps, validate a personal muscle percentage or measure growth.
- **Tension.** [Tran and Docherty](https://jssm.org/volume05/iss4/cap/jssm-05-707.pdf) varied volume load and time under tension in elbow flexion protocols with ten trained men. Both affected acute fatigue. The study supplies no exchange rate between kilograms and seconds. DYELry estimates tension from the timer and a configurable percentage. Raw set duration can include setup. A slower set alone is ambiguous.

## What would require more input?

**Effort.** [Research on estimating remaining reps](https://pubmed.ncbi.nlm.nih.gov/34542869/) found substantial variation in prediction accuracy. DYELry's [Effort](../../../specs/2026-12-31-explain-set-effort.md) defaults to Ok. Hard spans several possible reserves. Failed includes a form breakdown. Keep the label as context. Avoid converting it into an exact number of extra reps. Session RPE times minutes requires a separate whole-session rating, as in [Weakley et al.](https://link.springer.com/article/10.1007/s00421-017-3680-3).

**Critical load.** This is an interesting exercise-specific estimate of sustainable load. [A leg press study](https://pubmed.ncbi.nlm.nih.gov/26868642/) used several exhaustive bouts at different loads. [A deadlift study](https://pubmed.ncbi.nlm.nih.gov/32796415/) used four loads on separate visits. Normal programming, warm-ups and submaximal sets do not supply that protocol.

## First experiment

Compare like-for-like work without requiring a goal. Use the [recorded sets](../../../../../src/shared/types.ts), [effective load](../../../../../src/shared/body-load.ts) and [actual timestamps](../../../../../src/shared/helpers.ts). Match set count and reps when comparing rest. Exclude missing or nonpositive rest, interleaved work and sequence transitions from that calculation. For holds, compare time at comparable load. A fixed template can hide additional ability. Say "same recorded work" when capacity is unknown.

Use [XP](implementation.md#1-calculate-experience-from-the-active-profile) for accumulated activity. A day of twenty-rep squats can earn more activity credit than a day with a new best single. Keep both achievements visible on their own terms.

See the [comparison rules](comparisons.md) for the medal window, thresholds and synthetic cases.

## How recent is recent?

A [systematic review of detraining](https://www.mdpi.com/2813-0413/1/1/1) found too little high-quality evidence to set a general duration for retaining strength gains after training stops. The 30-day window describes the age of a recorded achievement. An expired medal cannot establish a loss of ability.

## Monthly medal trial

[Pareto dominance](https://pure.manchester.ac.uk/ws/portalfiles/portal/197034459/FULL_TEXT.PDF#page=59) can recognize an improvement when at least one relevant measure improves and the others hold or improve. Apply it to individual achievements. A lift can earn ordinary XP even if there is no comparison. Equipment geometry can vary the resistance through a lift, as illustrated by [variable-cam machines](https://www.tandfonline.com/doi/abs/10.1080/02640410701370663). Any coefficient used to tune XP is a game design choice.

An isolated benchmark compared consecutive visits by Movement with equal set count, matched side and mode, and no increase in effort or total rest. It checked load, reps and hold time, including later-set improvements, and required ten seconds saved for a rest-only award. A key combined month, Movement and observed changes. Repeated-best awards, user interface, reading files, persistence and celebrations were outside this trial.

The disposable Fold7 API 36 emulator ran optimized Hermes bytecode with synthetic days of ten sets across three Movements. An Android frame callback ran each calculation every frame as a stress test. Each of two runs measured 90 callbacks per case after warm-up. Control runs had a 16.67 ms median interval. Count a long gap when the interval exceeded 1.5 times the control median.

| Work per callback | Median compute time across the two runs | Long gaps per 90 callbacks |
| --- | --- | --- |
| Control | 0.01 ms | 0 and 0 |
| Scan 2,980 sets | 2.80 and 2.89 ms | 0 and 0 |
| Scan 29,800 sets | 15.73 and 15.15 ms | 39 and 31 |
| Scan 11 new days with previous results available | 0.40 and 0.39 ms | 0 and 0 |

The trial ran directly in a frame callback. It cannot establish frame rates in a React Native screen or on a physical phone. The [React Native performance guide](https://reactnative.dev/docs/performance) discusses the available frame budget. [Expo background tasks](https://docs.expo.dev/versions/latest/sdk/background-task/) can be deferred by the OS. A scheduled refresh can run on a suitable visit without depending on exact scheduling.

## Muscle weighting trial

Muscle percentages in [Progress](../../../../../src/app/progress/report/workload.ts) are independent. Adding them directly would reward assigning more muscles. In a synthetic example with two muscles at 80% and 40%, factors of 1 and 0.15 give a weighted mean of (80 + 6) / 120, about 0.717 before the assignment bonus. Changing the percentages to 40% and 20% produces the same answer. Two muscles at 1 preserve the original volume XP regardless of their percentages.

A weighted average keeps the factor between the smallest and largest assigned coefficients. It still responds to changing the mix. With a fallback of 1, removing a sole 100% calf assignment raises the volume multiplier from 0.15 to 1. Another option we considered gave half credit for volume beyond 5,000 kg per Movement on a training date. That leaves muscle tags out of the calculation but also affects high-volume days on other lifts.

The initial XP rules use a small bonus for several contributing muscles. It gives extra credit for a larger total assignment while limiting the effect of adding tags. Each 10 percentage points above 100% adds 1% to the weighted volume credit, up to a 20% bonus. Leave tension XP alone. Totals of 80%, 150% and 320% give bonus factors of 1, 1.05 and 1.20. Scaling every percentage preserves the average but can change this bonus. Compare with the same lifts before and after adding a minor muscle assignment.

The average sets the XP per kilogram per rep. Equal factors can still produce different XP for different loads, reps and times. Compare matched rep counts as well as all sets. The total assignment is a description of the lift. None of these experiments measures exhaustion.

### Trial checks for the maps and records

For a synthetic 100 kg set of eight lasting 40 seconds at 75% tension, the full Movement has 800 kg of volume, 30 estimated seconds and 3,000 kg·s of exposure. A muscle assigned 25% gets one set, 200 kg, 7.5 seconds and 750 kg·s in the ordinary report. A missing muscle assignment leaves the Movement record intact.

The XP split uses relative shares. If this is the only muscle assigned, it gets the full set's XP. At coefficient 1 that is 800 volume XP and 300 tension XP. If this is the only work that day, the match brings it to 2,200 XP. Check [the allocation](implementation.md#split-xp-across-muscles) with several contributing muscles too.

For one set of two reps at 100 kg with 24 tension seconds and no other work that day, use these checks before rounding.

| Muscle assignments | Volume XP | Tension XP | Daily match | Final distribution |
| --- | --- | --- | --- | --- |
| Pecs 100%, triceps 50% | 210 | 240 | 450 | 600 pecs, 300 triceps |
| Quads 50%, calves 50% | 115 | 240 | 355 | 440 quads, 270 calves |
| Pecs 10% only | 200 | 240 | 440 | 880 pecs |
| Missing or all zero | 200 | 240 | 440 | 880 Unassigned |

The first example includes a 5% volume bonus. In the second, the calves earn 15 volume XP and 120 tension XP before the daily match.

An isolated Bun trial compared a descending-load scan with checking every pair for dominance. The resulting lists included many intermediate combinations. The [Hall](comparisons.md#hall-of-fame) keeps three set records so a lifter can see the extremes at a glance. A longer timer can win exposure even when another set moved more weight for more reps.

### Calf balance check

How often a muscle leads the monthly XP map depends on the other exercises and training frequency. Check a different question for balance. Group all sets of one Movement by training date, compare median base XP per active date, then compare contributions on dates when both Movements were trained. Count both legs as logged. Compare standing and machine raises separately. Report sample sizes. Recompute the full daily match once for each candidate and check that allocated XP reconciles. A small sample from one lifter can inform game balance without establishing a universal conversion.

Use 0.15 for calf volume in the trial. Machine raises could earn substantially more XP per training day than squats or deadlifts at 0.5. The lower weight keeps the same time credit. A synthetic calf-only Movement assigned at 100% with 100 kg x 20 and 30 tension seconds earns 300 volume XP and 300 tension XP. The earlier 0.5 and 0.2 trials gave 1,300 and 700 base XP respectively. Compound lifts still use the weighted mean.

### Exercise record checks

Compare [the Exercise records](comparisons.md#exercise-records) on synthetic work. At 50 kg, sets of 10, 5, 10 and 8 reps total 1,650 kg. The best three consecutive sets give 1,250 kg. Picking the three largest would incorrectly skip the second set and give 1,400 kg.

A 600 kg block in two minutes beats a 2,400 kg block in ten minutes on kg per minute. A ten-minute volume record rewards the latter. Count only whole sets that fit. An isolated Bun trial checked the moving window against an independent scan of possible start positions. Test an exact boundary, a one-millisecond overrun, a later winning start, a single set and a set longer than the window. Use ten minutes for the hands-on trial.

For holds at 40 kg for 30 seconds and 60 kg for 20 seconds with 100% tension, expect 1,200 kg·s each and 2,400 kg·s in total. Moving the rest gap leaves exposure unchanged. With 75% tension, expect 900 kg·s each and 1,800 kg·s total.

## Medal corrections

An earlier experiment used bonus XP to test corrections. The [agreed rules](comparisons.md#rolling-medals) give medals zero XP. The isolated Bun prototype hashed the ordered inputs for each month, reused the unchanged prefix and replayed later months. A synthetic January curl set of eight followed by nine in February earned one candidate worth 1,000 trial XP. Changing January to nine removed both. Restoring January to eight reinstated one award. A full refresh kept the total at 1,000. Changing a comment caused no replay. Removing the baseline withdrew the award. The incremental and full scans agreed after each change.

A separate Mac test in Bun used synthetic ten-set days with a month boundary every eleven days. It alternated a fresh medal calculation over prepared days with encoding the ordered inputs and computing SHA-256 per month over prepared groups. After twenty warm-ups, sixty timed runs per case gave these medians.

| Synthetic sets | Replay medals | Encode and hash all months |
| --- | --- | --- |
| 3,000 | 0.157 ms | 0.320 ms |
| 30,000 | 1.795 ms | 3.706 ms |

These timings exclude storage and rendering. They compare one simple scoring rule with one encoding on a Mac. Recomputing every fingerprint visits every set. Use the full history for XP. For recent medals, [recalculate the bounded evidence](comparisons.md#rolling-medals) on manual and scheduled checks. This avoids maintaining fingerprints, edit tracking and historical checkpoints. Measure the complete refresh on Android with both synthetic history sizes.
