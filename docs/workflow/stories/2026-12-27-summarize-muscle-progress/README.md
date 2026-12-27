# Summarize muscle progress

I want a longer report to tell me both how much work I did and how much that amounts to per week. The figures, list and detail must all use the same numbers.

## Scope and acceptance

- Derive one summary per [muscle](../../../../src/global/constants.ts), keyed by stable muscle ID. Include all 19, even when a period has no work. Preserve the existing report's totals, coverage and exercise breakdowns.
- Keep the [current calculations](../../specs/2026-12-07-track-tension-time.md#progress-metrics). Sets count each eligible set once for every assigned muscle. Volume uses weighted kg·reps. Estimated tension uses completed seconds, tension percentage and muscle share. Retain left and right values and missing sides. Never sum the two credits for one bilateral set.
- Preserve a measured zero. When only timed work exists, rep volume is unavailable. An incomplete interval supplies no tension. A muscle with no eligible sets reports zero sets and zero work, distinct from work with an unavailable measure.
- For bounded periods longer than seven local dates show the actual total and derive its weekly average over all selected dates, including rest days. Seven days needs just the total. Supply raw totals for shorter spans and All time. Target comparisons are separate.
- This step is calculation and automated coverage only. Preserve today's screens, storage, language and public report behavior.

[Implementation plan](plan/implementation.md) | [Progress redesign](../../README.md#progress-redesign)
