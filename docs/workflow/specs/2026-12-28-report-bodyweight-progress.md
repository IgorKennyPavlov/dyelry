# Report bodyweight progress

[Exercise trends](../../../src/app/progress/exercises/exercise-detail/exercise-trend-chart/exercise-trends.ts), [muscle totals](../../../src/app/progress/report/workload.ts) and [kg per minute](../../../src/app/workouts/workout-detail/achieved-rate.ts) use the same [effective kg](2026-12-28-track-bodyweight-loads.md#calculation). Rep volume multiplies kg by reps. Exposure multiplies kg by credited tension seconds. Timed exercises retain weight, longest hold and total time. Muscle shares apply after adjustments. The [shared calculation](../../../src/shared/body-load.ts) uses a recorded `weight` as-is, including a weight converted from an earlier bodyweight set. Only `bodyLoad.body` uses the current bodyweight percentage.

## Review excluded sets

Negative calculated loads retain sets, reps, duration and tension. Exclude them from weight maxima, volume, exposure and kg per minute. Keep zero. Show available contributions and identify incomplete weight results. A missing percentage leaves the calculated load unavailable.

The [review list](../../../src/app/components/load-warning.tsx) shows the affected entries for the selected period and metric, with the calculation, date, movement, set number and side where recorded. Search appears above ten results. Open the set editor or the shared Exercise Data editor to correct inputs. Recalculate on return.

## Verification

[Report tests](../../../tests/integration/bodyweight-report.test.ts) cover separate sides, rates, partial totals, zero and timed holds. At 65%, 80 kg plus 10 kg gives 496 kg-reps over eight reps and 248 kg-reps at a 50% muscle share. Two eight-rep sets at 42 kg and -3 kg give 336 kg-reps. Correcting the second to 2 kg gives 352 kg-reps.

A regression test converts 80 kg of body weight at 65% with 10 kg added into a recorded 62 kg. After re-enabling bodyweight tracking at 70%, that set stays at 62 kg. A new set with the same body weight and resistance counts as 66 kg. At eight reps each and a 50% muscle share, the two sets contribute 512 kg·reps.

On the Fold7 API 36 emulator, the same 80 kg recorded weight at 10 reps and 30 seconds gave 800 kg·reps and 2,400 kg·s at full tension and full muscle share. With a 65% bodyweight rate, the previous build showed 520 kg·reps and 1,560 kg·s. Verified on the 411 dp dark cover and the 320 dp light layout with 130% text.
