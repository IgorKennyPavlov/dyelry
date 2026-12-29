# Report bodyweight progress

[Exercise trends](../../../src/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends.ts), [muscle totals](../../../src/app/progress/report/workload.ts) and [kg per minute](../../../src/app/workouts/workout-detail/achieved-rate.ts) use the same [effective kg](2026-12-28-track-bodyweight-loads.md#calculation). Rep volume multiplies kg by reps. Exposure multiplies kg by credited tension seconds. Timed exercises retain weight, longest hold and total time. Muscle shares apply after adjustments. Historical single weights retain the old multiplier in muscle reports only.

## Review excluded sets

Negative calculated loads retain sets, reps, duration and tension. Exclude them from weight maxima, volume, exposure and kg per minute. Keep zero. Show available contributions and identify incomplete weight results. A missing percentage leaves the calculated load unavailable.

The [review list](../../../src/app/components/load-warning.tsx) shows the affected entries for the selected period and metric, with the calculation, date, movement, set number and side where recorded. Search appears above ten results. Open the set editor or the shared Exercise Data editor to correct inputs. Recalculate on return.

## Verification

[Report tests](../../../tests/integration/bodyweight-report.test.ts) cover separate sides, rates, partial totals, zero and timed holds. At 65%, 80 kg plus 10 kg gives 496 kg-reps over eight reps and 248 kg-reps at a 50% muscle share. Two eight-rep sets at 42 kg and -3 kg give 336 kg-reps. Correcting the second to 2 kg gives 352 kg-reps.
