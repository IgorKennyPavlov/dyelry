# Plan bodyweight sets

I want to plan weighted pull-ups or assisted dips once and reuse that plan without treating an earlier weigh-in as today's measurement.

## Direction

- A Template can specify Bodyweight only, Weighted or Assisted and the corresponding external kg, along with the existing reps and side where applicable.
- Preserve the plan when duplicating a Template, copying a Session to Templates and creating a Session from a Template. Use fresh IDs and keep actual performance separate from the plan.
- The plan takes priority over history, including an explicit unassisted set. Starting the timer must preserve the planned adjustment. The set editor can still suggest a body weight.

## Acceptance direction

- Plan three sets with 15 kg added, no adjustment and 20 kg assistance. Each appears correctly after every copy path. Changing one copy leaves the source and other copies intact.
- A planned weighted hang carries its adjustment without a recorded duration. Pending sets stay out of Progress and prefill history. Completing a set records the actual values used that day.
- Existing Template weights and missing values remain identifiable. Copying a legacy plan cannot silently classify its kilograms as added weight, assistance or a body measurement.

[Implementation plan](plan/implementation.md) | [Open questions](questions.md) | [Bodyweight stories](../../README.md#bodyweight-training)
