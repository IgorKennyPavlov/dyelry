# Gamified Progress overview

I went into one cycle wanting to bring up my biceps. I also squatted for fun and hit a personal best. In another cycle I went from three sets of twenty squats to singles. I want to see what changed in the work I cared about and still hear about a surprise win elsewhere.

I have been benching 100 kg for two months. My max weight hasn't moved. Last month I needed two and a half minutes between sets. Today I did the same reps at the same effort with two minutes of rest. With Gamification on, I want to see that win as soon as I open Progress.

## Implementation

[Progress](../../../../src/app/progress/progress-screen.tsx) opens on Muscles unless the lifter enables [Gamification](../../../../src/app/settings/game-settings.tsx). The shared [map](../../../../src/app/progress/muscle-map/muscle-map.tsx) uses the largest visible reading in the current selection. The [Overview](../../../../src/app/progress/overview/overview.tsx) filters the dated credits by Movement and muscle while retaining the original daily match.

- The [XP rules](../../../../src/app/progress/overview/experience.ts) and [refresh](../../../../src/app/progress/overview/refresh.ts) calculate the profile's daily credits in batches. The [provider](../../../../src/app/progress/overview/game-provider.tsx) checks profile and input identity before replacing the saved result. The first check is manual. Calendar checks run when Progress is active, starting after the first successful check. Weeks start on Monday. Finish a running set before refreshing.
- [Comparisons](../../../../src/app/progress/overview/comparison.ts) use the latest two training dates per Movement within the chosen period. A comparison requires matching structure and reliable timing. Review [records](../../../../src/app/progress/overview/records.ts) against historical bests through the chosen end date. The saved [medals](../../../../src/app/progress/overview/medals.ts) use their own rolling windows.
- The snapshot stores credits, medal evidence, check date and rules version. Deleting the profile removes it. Training edits can leave this dated result out of sync until Refresh. The snapshot is excluded from backups. After a restart or training change, refresh to verify the original inputs before sharing XP or reopening the saved medal evidence in the live log.

## Behavior

Gamification starts off. Progress opens on Muscles and offers Exercises. When enabled, Overview becomes the first view alongside Muscles and Exercises. Keep one selected period across the available views and preserve access to the ordinary details and sharing in both modes.

I want to see where the work went. In Muscles, color the body map by the selected metric for any period. Sets, Volume, Tension and Load exposure remain available with Gamification on or off. [Retire weekly muscle targets](plan/implementation.md#retire-weekly-muscle-targets). Keep the seven-day report, weekly averages and all workout prescriptions.

Use the recorded history without asking the lifter to define a goal. A filter can focus the report on one muscle or Movement. Keep saved goals, cycles, maintenance tests, reminders and physique tracking out of this release.

Compare like with like. Name the Movement, result and any change in conditions. Several unrelated wins and losses cannot tell us whether a focused cycle worked. A gap in the log tells us when we last observed a result. It cannot establish a decline.

### Optional gamification

- The XP map and its scale appear before Hall of Fame, Medals, filters and comparisons. On a Fold7 cover the [level summary](../../../../src/app/progress/overview/experience-summary.tsx) sits above the figures. On shorter screens the figures come first. The [48 dp Refresh icon](../../../../src/app/progress/overview/refresh-control.tsx) sits beside the first-use prompt or the last check. Medals uses the same control.
- The [Overview headline](plan/comparisons.md#overview) highlights a meaningful comparison within the selection. If one Movement lacks a comparison, check the others in scope. Omit the headline when none qualify. The rest of Overview remains available.
- When enabled, use the Overview map to show how earned XP is distributed across muscles for the selected dates. Show a level and XP bar, period XP and a link to a dedicated Medals screen. Keep lifetime progress independent of the date filter. The XP map leaves the Muscles selection unchanged.
- [Split XP across muscles](plan/implementation.md#split-xp-across-muscles) using their relative assignments. Include Unassigned when there are no positive assignments. All shares together account for exactly the XP earned. Ordinary workload reports keep their independent muscle percentages.
- Open the [Hall of Fame](plan/comparisons.md#hall-of-fame) on its own screen alongside Medals. Give each Movement up to three set records. Show the heaviest recorded single, highest volume and highest load exposure. Tap a record to inspect the source set, date, effort and previous best. All time shows standing records. A selected period shows records established then, even if they have since been beaten.
- Add [Exercise records](plan/comparisons.md#exercise-records) to the Hall for the hands-on trial. Show most volume, best three consecutive sets and best ten minutes for rep work. For timed holds, show the highest total load exposure across one Exercise.
- Count [weighted volume and estimated tension](plan/implementation.md#credit-recorded-work) across recorded history. Credit whatever can be calculated from an incomplete set. Double the first 2,500 XP per local training day. Use [0.15 for the calf share of volume](plan/evidence.md#calf-balance-check). Tension XP stays at full value. A high-volume day can earn more than a record single. Keep the record visible. Rest weeks and deloads carry no penalty.
- Start at level 1. [Level 2 costs 50,000 XP](plan/implementation.md#derive-the-level-from-lifetime-xp). Each subsequent level costs 2,500 XP more than the previous one. Carry over any extra XP.
- Recognize [six medal categories](plan/implementation.md#4-refresh-xp-and-medals). One Refresh action and one interval cover XP and medals together. Default to Manual. Daily, Weekly and Monthly are optional. Show the last successful check date. A newly saved workout appears in reports immediately. Its XP, level and medals wait for the same manual or scheduled refresh. Keep Refresh available at any time.
- [Medals](plan/comparisons.md#rolling-medals) recognize recent achievements and carry zero XP. Judge each performance against the previous 30 days at the time of the lift. A medal stays active for 30 days including the day it was earned. Expiry leaves lifetime XP, level and dated records intact.
- A single set can earn multiple medals. Show both Strength and Repetitions when the set [breaks both records](plan/comparisons.md#single-set-records). Include each kind once in the recap.
- Show the collection and the refresh recap in two columns of [medal cards](../../../../src/app/progress/overview/medal-card.tsx). Pair the [artwork for each category](../../../../src/app/progress/overview/medal-image.tsx) with its name, Movement and date. Keep a lone last card the same width. In the collection, tap a medal to see it enlarged above the qualification rule, result and earlier sets. Recap cards are informational.
- Compare each successful refresh with the previous one. Renew active medals quietly. Celebrate new medals and those earned again after an absence. Explain changes in one recap.
- Use one sound switch. Off keeps the app silent. On keeps the training cues and gives a new medal the full guitar and cowbell celebration.

Overview and [report sharing](../2027-01-01-share-progress-reports/README.md) share one hands-on review. The [voice timer](../../stories/2026-12-07-control-set-timer-by-voice/README.md) stays on its own track.

This covers spontaneous Sessions and work taken from Templates and Programs. A [Program step](../../specs/2026-12-28-share-training-programs.md#what-a-session-keeps) marked Taken only creates a Session. A missed prescription says little about progress. Leave compliance scoring and inferred physiological ratings out.

## Review examples

| Earlier sessions | Recent sessions | What I expect to learn |
| --- | --- | --- |
| No goal entered | Same reps, load and reported effort with a minute less total rest | See the comparison without planning a cycle. |
| Three sets of eight | Two sets of eight at the same weight and rest per break | The ratios rose because one set disappeared. Skip the headline and keep both workloads visible in detail. |
| Barbell curls, hammer curls and pull-ups | Heavier barbell curls, steady hammer curls, fewer pull-ups | Show the changes by Movement. Avoid a verdict on biceps or a score based on muscle shares. |
| Biceps are the focus | More curl reps at the same load, rest and effort. A squat personal best too. | Keep the curl result in focus. The squat belongs in the unfiltered results. Neither result measures arm size. |
| Curls, 3 x 8 at 30 kg | 4 x 8 at 32.5 kg under the same conditions in each of the last three Sessions | Use the history to inspect both efforts. Different set counts exclude a direct headline. |
| Same starting curls | Same recent work, but rests grew from two minutes to three | Mention the longer rests alongside the extra work. |
| Bench rest goals of 2:00 and 2:15 | Identical bench work with 2:10 rests | The goals have different outcomes. The measured change and XP are identical. |
| Focus switches from biceps to pecs | Fewer weeks with recorded pec work | Describe the training frequency. Leave the verdict on appearance or dedication to the lifter. |
| Three sets of twenty squats | Heavier singles and lower total volume | Show the change in rep range. Compare singles with earlier comparable lifts where available. |
| The squat experiment ended | A squat record in a later cycle | Date the record to the lift. Leave the lifter free to connect the two cycles. |
| 100 kg, 3 x 6, Hard, 150 s rest | 100 kg, 3 x 6, Hard, 120 s rest | Same work with less rest |
| Bench is the focus, no squat goal | Bench improves, squats decline | Celebrate bench progress. Keep the measured squat change available in Exercises. |
| 140 kg for five squats | 125 kg for five under comparable conditions | Show the 15 kg change. Leave the meaning of that result to the lifter. |
| Squats last recorded 42 days ago | No new squat result | Last recorded 42 days ago. Current ability is unknown. |
| Target is 3 x 6 at 100 kg with shorter rests | 3 x 5 at 100 kg with shorter rests | Fewer reps make this a different test. Keep the last comparable result. |
| No history for this movement | First recorded sets | New baseline, no percentage change |
| 1,500 base XP in the morning | 1,500 more that evening | Earn 5,500 XP that day, including one 2,500 XP match. |
| A recorded set at 80 kg x 10 with a volume factor of 1 | Duration unavailable | Credit 800 base XP for volume. Leave tension unavailable. |
| Level 1 before importing history | Refresh with 103,000 lifetime XP | Reach level 3 with 500 XP toward level 4. |
| Same work logged | Seven days or a custom period selected | Show the workload map. Keep the seven-day view free of weekly target controls and statuses. |
| Four consecutive sets at 50 kg for 10, 5, 10 and 8 reps | Review the Exercise | See 1,650 kg total and 1,250 kg for the best three. The five-rep set stays in the winning sequence. |
| Two complete sets exactly ten minutes apart from first start to last stop | Move the stop one millisecond later | The first pair fits, the edited pair no longer qualifies together. |
| Holds at 40 kg and 60 kg | 30 and 20 tension seconds respectively | See 2,400 kg·s across the Exercise, including both holds exactly once. |
| A 110 kg set for six before the month | A monthly best of 105 kg for five | The monthly report keeps the lift. It did not break the earlier record. |
| 110 kg for six and 95 kg for ten | 115 kg for one | Show the new single and the 950 kg volume record. Show the 110 kg set only if it wins exposure. |
| A 100 kg single | A 105 kg single marked Failed | Tap the new single to see the date, effort, source set and previous 100 kg single. |
| A slow triple | Six faster reps with the same load | The triple can retain the exposure record. The six can win volume. |
| A past month selected | A new best today | Keep that month's map, headline and records set then unchanged. Refreshing medals still uses the refresh date. |
| A 900 XP set assigned to pecs at 100% and triceps at 50% | Refresh and view the XP map | See 600 XP for pecs and 300 XP for triceps. |
| No positive muscle assignments | Refresh | Keep all earned XP visible under Unassigned. |
| Volume selected in Muscles | Turn Gamification on | The Muscles map still shows Volume. Overview shows the XP distribution after Refresh. |
| A 100 kg single in May | 105 kg in June and 110 kg in July | June shows the 105 kg record. All time shows 110 kg. |
| Gamification off | Open Progress | Open Muscles with Exercises alongside it. Both reports support sharing. Overview and all game features are absent. |
| Gamification on | Open Progress | Open Overview with Muscles and Exercises alongside it. |
| Overview selected | Disable Gamification | Return to Muscles with the same dates and workload metric. Back cannot reopen Overview. |
| A single bench visit and two comparable squat visits | Same squat work and effort with one minute less rest | Feature the squat change. Filtering to bench alone removes the headline. |
| One visit per Movement | Open Overview | Keep the XP map and other available results. Omit the headline and its space. |
| Gamification on | Change dates | Update period XP. Leave the lifetime bar intact. Open the medal collection on its own screen. |
| Earlier bests of 100 kg x 8 and 105 kg x 7 | 105 kg x 8 | See Strength and Repetitions together. |
| Only 100 kg x 8 in the previous 30 days | 105 kg x 9 | Both bests fell in one set. Show both medals even without an exact match. |
| 8 reps at 100 kg, Failed | 9 reps at 100 kg, Failed | Compare all completed reps. A missed tenth does not invalidate the ninth. |
| Eight pull-ups at 80 kg body weight | Eight at 85 kg with the same assistance and a 100% bodyweight rate | Count the extra 5 kg of effective load just like another 5 kg on the belt. |
| A medal earned on January 15 | Refresh on February 13, then February 14, with no new work | The medal is still active at the first check and gone at the second. The dated record and lifetime XP stay the same. |
| A completed rep marked Failed | A heavier attempt with zero reps | Credit recorded tension for the miss. Keep the completed load as the record. |
| A fresh XP result | Save a workout | Update the training reports. The bar and collection keep the previous date and totals until Refresh succeeds. |
| A profile with imported workouts | First visit with Gamification enabled | Offer Refresh. An unchecked history is different from a history with zero awards. |
| Several months since the last check | The lifter taps Refresh | Credit all training days. Show only medals still active on the refresh date. |
| Sound off, then on | A new award at each refresh | The first stays silent. The next plays guitars and cowbell together. |
| January result supports a February medal | A January correction removes the improvement | Remove the unsupported medal. Derive XP from the corrected work. |
| A medal was withdrawn in the previous refresh | Correct the log and earn it back | Celebrate the addition once. The medal itself carries no XP. |
| A medal is still present | Recheck the same history twice on the same date | The collection and XP stay unchanged. The celebration stays silent. |
| A rep set with an unusually long timer | The lifter corrects the time | Recheck affected XP and comparisons. Leave genuine long holds alone. |

[Research and worked comparisons](plan/evidence.md) · [Implementation plan](plan/implementation.md) · [Original gamification idea](https://github.com/IgorKennyPavlov/dyelry/issues/6) · [Sharing](../2027-01-01-share-progress-reports/README.md)

## Verification

The January 2 Android trial used disposable Fold7 API 36 profiles. The initial integrated build passed Progress, detail navigation, assignment, profile isolation, backup and recovery at 411 dp dark and 320 dp light with 130% text. The final QA build at `00bd935` passed the Overview flow at both widths, including opt-in, refresh, recap, records, medals, JSON sharing and restart. The narrow case required scrolling to Inspect JSON in the test. The baseline gallery uses `00b680b`. English and Russian captures use synthetic training.

An 18-day import with 270 sets reached level 5 with 243,896.34 lifetime XP and 97,113.22 XP for the selected seven days. An immediate repeat check left the level in place without a second celebration. The filtered Bench example compared 86 kg for 8 / 8 / 8 with 87 kg for 8 / 8 / 9 at 220 seconds of total rest each.

Type checking, lint, formatting and 348 Bun tests passed. The emulator ran without sound. Audible playback, TalkBack speech, physical devices and iOS remain unverified. The large-history timing trial ran in Bun. Android responsiveness with a large history still needs a device trial.

## January 2 layout review

The Android QA build at `2005351` passed Overview, Progress, muscle assignment and search on a disposable Fold7 API 36 emulator at 411 dp dark and 320 dp light with text scaled to 130% on the narrower screen. Both figures and the XP scale were visible before scrolling. Clearing a query with the keyboard open succeeded at both widths. Opening Strength revealed the qualifying sets and the previous result. The original profile and workout data stayed outside the trial.

The English and Russian comparisons use the same synthetic history for each pair. A separate three-day sample at `3fab581` earned all six categories, including Density for shorter rests. Filtering to Squat left a single half-width card. The later keyboard fix reused shared controls and kept the same artwork and card layout.

Type checking, lint, formatting and all 348 Bun tests passed. This review covered the Android UI. It did not test iOS, TalkBack speech, audio playback or a physical phone.
