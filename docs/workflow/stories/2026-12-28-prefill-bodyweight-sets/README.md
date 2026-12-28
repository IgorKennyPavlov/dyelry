# Prefill bodyweight sets

I want to enter my body weight once during a workout and reuse the last relevant assistance or resistance without typing it again.

## Direction

- Respect the existing [Prefill new sets](../../specs/2026-12-27-prefill-set-details.md) preference for all suggestions. Look up each missing input independently within the active profile.
- Body weight comes from the latest eligible bodyweight measurement across exercises and sides. Prefer this Session, then earlier Sessions.
- Adjustment kind, amount and applicable reps come from the last eligible set of the same exact exercise. For unilateral work, match the selected side. Bodyweight only is a real previous choice and supersedes earlier extra weight.
- Sets from [Templates](../2026-12-28-plan-bodyweight-sets/README.md) use the same lookup as manually added sets. Saved values and manual edits or clears win per field. The measured weight in an ordinary lift and an ambiguous legacy number are never sources of body weight or external load.

## Acceptance direction

- After an 81 kg weigh-in for dips, a pull-up with previous body weight 80 kg and 15 kg added suggests 81 kg with 15 kg added. If the user changes the adjustment to 10 kg assistance and saves, the next matching set suggests 10 kg assistance.
- Changing sides refreshes untouched side-specific suggestions. The body weight stays available even before choosing a side. A timed exercise gets no reps suggestion.
- Off leaves new measurements empty and preserves the selected side. Suggestions alone never dirty a draft or write history. Saving a new measurement never changes an earlier set.

[Implementation plan](plan/implementation.md) | [Bodyweight stories](../../README.md#bodyweight-training)
