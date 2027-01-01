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

Compare the earlier 10 XP per training day with a trial that gives one XP per kilogram per completed rep, 10 XP per estimated second under tension and 10,000 XP once per training day. These rates are game design choices. A day with 5,000 kg of volume load and 300 seconds of tension earns 18,000 XP. One set can contribute both volume and time. A timed hold contributes time alone.

The tradeoff shows up in a squat cycle. Three sets of twenty at 60 kg with 180 seconds under tension earn 15,400 XP. Three singles at 160 kg with 18 seconds earn 10,660 XP, even on a record day. Is that the balance we want? If historical rates change, should XP follow corrected report totals? Try recalculating from current settings and the log so backup and restore stay deterministic.

## How quickly should levels get more expensive?

Tune costs after choosing the XP unit. For the workload trial, start at level 1, charge 50,000 XP for level 2 and add 10,000 to each subsequent price. At 18,000 XP per training day, levels 2, 3 and 4 arrive on days 3, 7 and 10. Keep the 50 XP starting price and 10 XP increments as the attendance-only comparison.
