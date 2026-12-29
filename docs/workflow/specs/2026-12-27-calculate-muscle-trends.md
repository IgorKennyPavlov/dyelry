# Calculate muscle trends

[getMuscleTrends](../../../src/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-trends.ts) takes profile Sessions, current exercise definitions, one muscle and an optional [range](../../../src/app/progress/period/period.ts). Dates include local midnight at the start and exclude the end boundary.

- One to six dates use days. Exactly seven dates return undefined for the weekly comparison. Eight through 90 dates use Monday to Sunday weeks. Longer ranges use calendar months.
- All time uses months from the first dated Session through the last dated Session across the profile. Empty All time returns undefined. A bounded range keeps its quiet intervals even when the muscle has no history.
- Read chronological buckets with zero-based `at(index)` and `length`. Gaps are generated on demand. Each ID uses the unit and calendar start. Clipped buckets expose actual dates and a partial flag.

Session start determines placement. Each contributing Session supplies its ID, start, title and unrounded measurements from the [report](../../../src/app/progress/report/workload.ts). Planned sets are excluded. Each assigned muscle receives one set credit per eligible set. Side totals stay separate for both measurements. Null means unavailable. Quiet buckets have zero totals and no contributors. `hasHistory` indicates any contribution for this muscle in the selection. No extrapolation or target comparisons apply.

## Verification

[Focused tests](../../../tests/unit/app/progress/muscles/muscle-detail/muscle-trend-chart/muscle-trends.test.ts) passed in America/New_York and Europe/Berlin, including daylight saving, leap day, sparse history and report reconciliation. All 246 tests, project checks, diff checks and local links passed. Android presentation belongs to the [muscle chart](../README.md#progression-charts).
