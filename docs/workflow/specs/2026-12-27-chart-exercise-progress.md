# Chart exercise progress

[Exercise detail](../../../src/app/progress/exercises/exercise-detail/exercise-detail-screen.tsx) shows one [chart](../../../src/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trend-chart.tsx) above the searchable Session breakdown. It uses the active profile, shared period, exact exercise title and current tracking mode from the [exercise series](2026-12-27-calculate-exercise-trends.md). The exercise assignment shortcut stays available. Chart selection is local and read-only.

## Measures and selection

- Reps defaults to Max weight and also offers Max set volume and Total volume. Time defaults to Max time and also offers Max weight and Total time. Weight uses signed kg, volume uses kg times reps and time uses minutes and seconds. Round time to milliseconds before splitting minutes and seconds. Localize fractional values.
- Show the latest Session and period high for the chosen measure. Start on the latest Session and retain its ID across measure changes. Fall back to the latest available Session if the selected ID leaves the period. Show the empty report when the exercise drops out.
- Plot Sessions in chronological order at equal spacing. The [shared frame](../../../src/app/progress/trends/trend-frame.tsx) and [geometry](../../../src/app/progress/trends/trend.ts) show up to 21 Sessions at a time. Tap the nearest position or step one Session at a time, including across gaps. Endpoints show dates. The selected timestamp and position distinguish same-day Sessions.
- Distinguish sides by shape and text. Leave gaps for unavailable readings and label partial totals. Show the selected result and recorded sets with weight and reps or time. Match reading setKeys to each set's composite key to mark every tied winner or total contributor across repeated slots.

## Verification

[Chart tests](../../../tests/unit/app/progress/trends/trend.test.ts) cover selection, scaled taps, signed and flat plots, fractional volume and localized time. The full Bun suite, `bun run check`, `git diff --check` and documentation checks passed.

General verified Android on the Fold7 cover in light English and at 320 dp with 1.3 text scale in dark Russian. Checks included 85 kg, 750 and 1670 kg times reps, holds of 0:58 and 2:04, the 1:00 rounding boundary and localized 2:04.496. Selection survived measure changes. Taps and chevrons covered single points and 51 Sessions. Fixtures included unequal and missing sides, signed loads, ties, zero, gaps and partial volume. iOS and spoken TalkBack remain unverified.

[Workflow](../README.md#progression-charts)
