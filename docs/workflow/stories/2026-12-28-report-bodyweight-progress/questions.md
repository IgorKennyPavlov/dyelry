# Open questions

## How should Max weight and volume read across a change in recording method?

The [exercise chart](../../specs/2026-12-27-calculate-exercise-trends.md) currently uses the logged kg. Muscle reports apply the exercise percentage first. An old push-up logged as 80 kg can therefore appear heavier than a new 62 kg effective set even when the new set adds 10 kg.

**Proposal for review**

Use effective kg for new bodyweight points. Keep the old readings visible and label their basis. Mark the transition and avoid claiming a new record across incompatible measurements. Decide whether to separate the series or mark mixed points, including a Session containing both formats. Reviewed conversions can join the effective series.

[Story](README.md) | [Implementation plan](plan/implementation.md)
