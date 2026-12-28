# Report bodyweight progress

I want the load shown in my set, my exercise progress and my muscle workload to agree, including on assisted and weighted days.

## Direction

- Use the [effective load](../2026-12-28-track-bodyweight-loads/README.md) of a structured set for weight-based calculations. Show the recorded body weight and adjustment alongside the current percentage from Exercise Data. Apply the percentage once to body weight, before the adjustment and muscle allocation.
- For Reps, calculate set volume as effective kg times reps. Sum actual set volumes. For Time, keep longest hold and total time. Both modes retain a weight measure.
- Keep [muscle credit](../../specs/2026-12-07-track-tension-time.md#progress-metrics), tension seconds, set counts, sides, target ranges and period selection intact. Use effective kg for estimated load exposure. Assistance changes the load without reducing the seconds or reps.
- Use one series for [reconstructed history](../2026-12-28-reconstruct-bodyweight-history/README.md) and new sets. Both use the same calculation and the current exercise percentage. Resolve ambiguous entries during reconstruction. Progress needs no special flags, exclusions or chart modes for older entries.
- Ordinary lifts and single weights in untouched backups retain their existing calculations. Separate assistance progression charts are outside this story.

## Review excluded sets

- A [negative effective load](../2026-12-28-log-bodyweight-sets/README.md#when-assistance-exceeds-the-estimated-load) still counts toward sets, reps, duration and tension. Exclude it from weight maxima, volume, estimated load exposure and kg per minute. Keep zero eligible and preserve existing signed single-weight records.
- Mark affected weight results as incomplete. Show the result from usable measurements or an unavailable value if none remain. Provide a tappable count such as "2 sets excluded" even when there is no value to plot.
- List only the sets excluded for negative load in the selected period, exercise or muscle, metric and side. Show each once with the Session date and name, exercise, set number, side when applicable and calculated load. Explain the calculation. Offer search for more than ten entries.
- Tap a row to open the exact set in the existing editor. Link percentage corrections to the shared Exercise Data editor. Return to the same report and selection, recalculate the result and clear resolved warnings.

## Acceptance direction

- At 80 kg, 65% and 10 kg added, 8 reps yield 62 kg and 496 kg-reps. A muscle with 50% share receives 248 kg-reps. The same set with 10 kg assistance yields 42 kg and 336 kg-reps before muscle allocation.
- A 30-second hold at 55 effective kg, 100% tension and 50% muscle share credits 15 seconds and 825 kg-seconds, with no rep volume.
- Two sets of eight at 42 kg and -3 kg yield 336 kg-reps with one excluded set. Both sets and all 16 reps count. Correcting the second load to 2 kg updates the total to 352 kg-reps and clears the exclusion.
- An old 90 kg entry reconstructed as 80 kg body weight plus 10 kg resistance and a new set with the same inputs both report 62 kg at 65%. At eight reps each, both contribute 496 kg-reps. The chart shows no drop at the transition.
- Each chart point traces back to the contributing sets. Missing measurements remain distinguishable from a measured zero.

[Implementation plan](plan/implementation.md) | [Bodyweight stories](../../README.md#bodyweight-training)
