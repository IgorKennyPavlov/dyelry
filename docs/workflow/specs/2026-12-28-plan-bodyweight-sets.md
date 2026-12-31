# Bodyweight and Template positions

Templates keep the workout name, ordered exercises and set positions. A set stores an ID, optional side and optional [prescription](2026-12-31-compose-workouts-from-templates.md). A plan can suggest added weight, assistance or bodyweight alone. The measured personal body weight, actual effort, private notes and timer values belong to the recorded Session.

[Copy to Template](../../../src/app/workouts/copy-to-template.ts) and [copy to Session](../../../src/app/workouts/copy-template-to-session.ts) assign fresh IDs. A new Session starts with planned positions and the usual [current Exercise suggestions](2026-12-28-prefill-bodyweight-sets.md) after timing. Pending positions stay out of reports. Only version 3 is supported. Recorded results in Template sets fail validation. Existing Sessions keep their recorded values.

## Verification

[Copy tests](../../../tests/unit/app/workouts/copy-to-template.test.ts) and [report tests](../../../tests/integration/template-reports.test.ts) check projection, identity and planned positions. Android checks both copy directions with synthetic data.
