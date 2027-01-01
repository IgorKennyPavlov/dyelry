# Overview decisions

These proposals are open. See the [plan](plan/implementation.md) for the agreed attendance and level rules.

## What counts as progress during focused training?

What was the lifter trying to improve, under which conditions, and what would they have accepted getting worse? Use a real example to decide whether the first version needs a saved performance goal.

Try one focus on Overview. A weekly workload target can answer "Did I train my chest as much as I intended?" A performance goal can answer "Can I do the same bench workout with less rest?" The existing [weekly ranges](../../specs/2026-12-27-edit-weekly-muscle-targets.md) support the first question. The second requires a comparable result and a target.

For example, keep 100 kg, three sets of six and Hard or easier fixed. Aim for both rests at or below 2:00. If the longer rest fell from 2:30 to 2:10, show "20 seconds less rest. 10 seconds to go." Test this against fewer reps, a failed rep and interleaved work. Show the last comparable date when there is no new test. With no focus selected, consider a single recent achievement or an invitation to choose a focus.

## How quickly should levels get more expensive?

Try starting at level 1 with 0 XP. Charge 50 XP for level 2, then add 10 XP to the price of each subsequent level. The cumulative thresholds would be 50, 110, 180 and 260 XP. At 150 XP the lifter is level 3 with 40 of the next 70 XP earned.

## Should goals award bonus XP?

Try celebrating the first recorded step toward a goal and reaching it. A lifter may intentionally change focus. If these milestones also grant XP, decide how to preserve earned credit when a goal changes. The current [profile preferences](../../../../src/store/weekly-targets.ts) only retain the latest weekly ranges. They cannot reconstruct which goals existed in the past.
