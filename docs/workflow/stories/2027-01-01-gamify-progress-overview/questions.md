# Overview decisions

These proposals are open. See the [research](plan/evidence.md) and [implementation plan](plan/implementation.md).

## Can Overview work without saved goals?

Try opening straight into the most recent comparable performances. Let the lifter narrow the report to a muscle or Movement when they care about it. Changing the selection changes which results appear. Avoid asking the lifter to define success in advance or assigning one score to a whole muscle.

Would the existing date selector cover a cycle review? Try selecting a past date range and a Movement to see the work already logged. Leave Sessions and earned XP untouched.

Keep saved cycles, improvement targets and maintenance checks as a possible extension. For example, an earlier workout could supply conditions for a target of two rests of at most 2:00 between three sets of six at 100 kg. Existing weekly muscle targets stay available.

## What should the headline say?

Try answering "What have I started doing regularly?" Compare similar efforts on the same Movement. Call out a first achievement immediately. When the lifter repeats it, say how often. If it took longer rests or more effort, say so in the same breath. If the evidence is sparse, show the latest result and what is missing.

Try ordering comparable results by recency. The biggest improvement may be an outlier. When Movements disagree, name each one. How many recent Sessions make the answer useful without hiding an earlier decline? The examples use three to explore repeatability.

## Which unexpected wins deserve a line?

Try one extra line for a new heaviest completed lift outside the focus. Compare with the profile's earlier records, even those outside the selected period. A first observation supplies a baseline. A later record can prompt a look back at earlier training without assigning credit to a particular cycle.

## If we keep maintenance, which result counts as the final check?

Try showing the last confirmation date throughout the cycle. At the end, suggest a qualifying result from the final week and let the lifter confirm it or choose the actual test. Only count a result below the minimum as a missed check when the lifter identifies it as a test. Leave light days alone. Would a dated result suffice between checks, or is a periodic reminder useful?

## How should work earn XP?

Try the [daily bonus](plan/implementation.md#1-calculate-experience-from-the-active-profile) first. Does doubling the first 2,500 points feel right on light days and long workouts? If Movement settings change, should historical XP follow the corrected log? Prefer recalculation so restoring the same data gives the same answer.

Would [a weighted average of fixed muscle coefficients](plan/implementation.md#1-calculate-experience-from-the-active-profile) feel fair? It uses the percentages the lifter already enters. Both calf raise variations could receive the same discount, and changing the muscle mix could change XP even with identical lifts.

Should substantial work across several muscles earn a small extra bonus? Compare the [capped bonus and volume taper](plan/evidence.md#muscle-weighting-trial). An extra muscle tag can change XP. The taper also reduces credit for high-volume free weight work. Try the same test with a Movement that has no muscle assignments.

## How quickly should levels get more expensive?

Start at level 1 and try 50,000 XP for level 2. Compare adding 2,500 to each subsequent price with adding 10,000. Check the time between levels for a returning lifter as well as a new one.

## How should medals work?

Try 1,000 XP per distinct medal, outside the daily bonus. How should overlapping improvements count? Try one medal per Movement and kind per month. Decide whether multiple improvements in a single comparison count together. How often must a past best be repeated to become a new normal? What should a completed rep marked Failed qualify for?

Should monthly refresh be optional? Try manual Refresh by default, with monthly checks available after the first successful refresh. Either path checks the entire log, including the current month to date.

If a corrected result earns back a previously seen medal, should it play again? Prefer quiet reinstatement and a single summary for imported history.
