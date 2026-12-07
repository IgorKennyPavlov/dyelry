# Open questions

## Defaults and historical stats

What should Last week stats display for rep-based exercises whose tension percentage is blank? Should changing an exercise’s percentage recalculate older sets or apply from that point on?

**Proposal.** Leave the new time and exposure estimates blank for an unconfigured rep-based exercise. Use the currently assigned exercise percentage to calculate stats for all sets with a complete interval, following the existing muscle-share model. Revisit this approach if comparing historical estimates before and after technique changes is important enough to store a percentage per set.

## Timed templates

Should a timed Template set have an explicit target duration? The shared editor currently expects reps, while the actual timer runs only in Sessions.

**Proposal.** A timed Template set holds the planned load. The copied Session records the actual duration when the set is run. Add a duration target only if it is useful when preparing a workout.

[Story](README.md) · [Implementation plan](plan/implementation.md)
