# Simplify workout Templates

Templates keep the workout name, ordered exercises and set positions. A set stores an ID and optional side. Unilateral sets request a side. Performance measurements, effort, notes and timer values belong to the recorded Session.

[Copy to Template](../../../src/features/workouts/copy-to-template.ts) and [copy to Session](../../../src/features/workouts/copy-template-to-session.ts) assign fresh IDs. A new Session starts with planned positions and the usual [history suggestions](2026-12-28-prefill-bodyweight-sets.md) after timing. Pending positions stay out of reports. Older Template sets lose non-structural fields when read. Version 3 rejects non-structural set fields. Existing Sessions keep their recorded values.

## Verification

[Copy tests](../../../tests/unit/features/workouts/copy-to-template.test.ts) and [report tests](../../../tests/integration/template-reports.test.ts) check projection, identity and planned positions. Android checks both copy directions with synthetic data.
