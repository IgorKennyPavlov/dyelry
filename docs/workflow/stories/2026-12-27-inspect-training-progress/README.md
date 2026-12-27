# Inspect sets by muscle and exercise

I can see how much I trained, which movements contributed and which sets lack muscle data. I can explain a number without leaving the report to reconstruct it by hand.

## Direction

- Use a report selector for Sets by muscle group and Sets by exercise. Keep the period in view. Show Session and set totals, labeled counts and proportional bars. Keep current volume, tension, load exposure and left/right values accessible in muscle details.
- Search and sort by most sets, fewest sets or name. Open a muscle to see contributing movements and shares. Open an exercise to see contributing Sessions. Provide search in long breakdowns too.
- Show coverage and a way to review unassigned movements. Open the one Exercise Data editor from a movement. Progress has no assignment picker or independent edit form. Leave time-series charts and additional metrics for future work.

## Acceptance direction

- Every eligible set appears once in the overall total and once under its exercise. A compound movement can contribute to several groups. Summing group counts cannot stand in for the overall count.
- Movements without metadata still appear by exercise. After editing a distribution, return to the same period, report and search position with refreshed values. Distinguish an empty period, missing assignments and no matches.

Builds on [Edit exercise data in one place](../../specs/2026-12-27-redesign-exercise-data.md) and [Choose the reporting period in Progress](../../specs/2026-12-27-choose-progress-period.md).

[Implementation plan](plan/implementation.md) | [Redesign sequence](../../README.md#redesign-stories)
