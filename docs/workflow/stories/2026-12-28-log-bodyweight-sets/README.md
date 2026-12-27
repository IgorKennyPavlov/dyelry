# Log bodyweight sets

I want to log an unassisted set quickly and change the load between sets without editing the exercise.

## Direction

- For a [bodyweight exercise](../2026-12-28-configure-bodyweight-exercises/README.md), replace the normal Weight input with Body weight (kg) and a single choice of Bodyweight only, Weighted or Assisted. With no plan or suggestion, start on Bodyweight only.
- Show one extra kg input for resistance or assistance only when relevant. The user enters a positive amount. The selected option supplies the sign. Show the effective load as a read-only result.
- Keep the [existing set flow](../../specs/2026-12-27-redesign-set-entry.md). Reps sets keep their recorded duration. Timed sets keep their timer and omit reps. Side, effort, comments, rest and Save remain available as today.

## Acceptance direction

- At 80 kg and 65%, plain, weighted by 10 kg and assisted by 10 kg show 52, 62 and 42 kg. Switching back to Bodyweight only removes any external contribution. Switching between assistance and resistance cannot silently reverse an entered adjustment.
- A missing required measurement stays visibly incomplete. Save validates the chosen mode. Reopening a completed set shows the original inputs and adjustment direction. History distinguishes assistance from resistance even without color.
- Ordinary sets retain their existing editor. Opening or correcting unrelated fields on a legacy set preserves its original weight and timestamps. Starting and stopping remain independent of load entry.

[Implementation plan](plan/implementation.md) | [Open questions](questions.md) | [Bodyweight stories](../../README.md#bodyweight-training)
