# Summarize muscle progress

[`summarizeMuscles`](../../../src/app/progress/muscles/muscle-summary.ts) takes a [report](../../../src/app/progress/report/workload.ts) and its resolved [period](../../../src/app/progress/period/period.ts). It returns a new map keyed by all 19 [muscle IDs](../../../src/shared/constants.ts). The input report stays sparse and retains its coverage and exercise breakdowns.

Each entry has a `total` with a set count and left/right pairs for volume, tension and load exposure. The [workload rules](2026-12-07-track-tension-time.md#progress-metrics) credit a bilateral set once per assigned muscle and record its work on both sides. A muscle with no sets gets zeros throughout. For recorded sets, zero stays zero and unavailable values stay `null`, including volume for timed-only work and tension without a completed interval.

Bounded periods longer than seven local dates also supply `weekly`. Each available value is multiplied by seven and divided by the number of local dates from the inclusive start to the exclusive end, including rest days. Calendar arithmetic preserves the date count across daylight saving changes. Shorter periods, seven dates and All time supply only `total`.

[Summary tests](../../../tests/unit/app/progress/muscles/muscle-summary.test.ts) cover shifted ranges, 39 sets over 30 dates averaging 9.1 per week, empty reports, mixed tracking, missing sides and repeat calls.

[Progress redesign](../README.md#progress-redesign)
