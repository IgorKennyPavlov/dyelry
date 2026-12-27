# Report bodyweight progress

I want the load shown in my set, my exercise progress and my muscle workload to agree, including on assisted and weighted days.

## Direction

- Use the [effective load](../2026-12-28-track-bodyweight-loads/README.md) of a structured set for weight-based calculations. Preserve the entered body weight, percentage and adjustment for inspection. Apply the percentage once, before muscle allocation.
- For Reps, calculate set volume as effective kg times reps. Sum actual set volumes. For Time, keep longest hold and total time. Both modes retain a weight measure.
- Keep [muscle credit](../../specs/2026-12-07-track-tension-time.md#progress-metrics), tension seconds, set counts, sides, target ranges and period selection intact. Use effective kg for estimated load exposure. Assistance changes the load without reducing the seconds or reps.
- Ordinary lifts and unconverted history keep their existing results. Separate assistance progression charts are outside this story.

## Acceptance direction

- At 80 kg, 65% and 10 kg added, 8 reps yield 62 kg and 496 kg-reps. A muscle with 50% share receives 248 kg-reps. The same set with 10 kg assistance yields 42 kg and 336 kg-reps before muscle allocation.
- A 30-second hold at 55 effective kg, 100% tension and 50% muscle share credits 15 seconds and 825 kg-seconds, with no rep volume.
- Each chart point traces back to the contributing sets. Missing measurements remain distinguishable from a measured zero. A mixed period makes the basis of old and new values clear.

[Implementation plan](plan/implementation.md) | [Open questions](questions.md) | [Bodyweight stories](../../README.md#bodyweight-training)
