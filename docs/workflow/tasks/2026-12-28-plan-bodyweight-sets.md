# Simplify workout Templates

I want to reuse the layout of a workout and start each set with my latest result, even when the Template is months old.

## Direction

- For all exercises, keep the Template name, exercises in order, number of sets per exercise and side for unilateral sets. Omit weights, reps, body weight, resistance, assistance and timing. Adding a set needs no performance fields or copy options.
- Apply the same rule when copying a Session to Templates, duplicating a Template and starting a Session from one. Give copies fresh IDs. Pending sets stay out of Progress and prefill history.
- When logging a set, use the same [prefill preference](../specs/2026-12-27-prefill-set-details.md) and latest eligible result as a manually added set. For [bodyweight exercises](2026-12-28-prefill-bodyweight-sets.md), look up body weight and adjustment separately. Manual edits always win.
- Old Templates can be discarded. Skip legacy Template migration and support for old Template backups. Keep existing Sessions, including those created from Templates, and Exercise Data intact.
- Revisit prescribed weights or reps if feedback shows a need. The [training programs idea](../ideas/2026-12-28-share-training-programs.md) covers more detailed prescriptions.

## Acceptance direction

- Copy a Session with three bench press sets at 60 kg for eight reps. Record 65 kg for seven reps later. Starting the Template creates three pending sets. The first set's draft suggests 65 kg and seven reps. Save 67.5 kg for six reps and the next draft suggests that result. The Template stays unchanged.
- Preserve left and right set order through every copy. Suggest results for the matching side. A timed hang has no reps field. With prefill off or no eligible history, measurements stay empty until entered.
- Export and restore a new Template. Its structure survives without measurements. Turning off bodyweight tracking requires no Template changes.

## Implementation

1. Limit Template sets to identity and applicable side in the [workout format](../../../src/store/persistent-store/workout-json.ts), [copy to Template](../../../src/features/workouts/copy-to-template.ts) and [copy to Session](../../../src/features/workouts/copy-template-to-session.ts). Use the existing ordered set entries for set count. Mark new Session entries as planned. Leave measurements absent so they remain eligible for prefill.
2. Simplify [Template set entry](../../../src/features/workouts/exercises/exercise.tsx). Allow adding and removing sets and assigning sides without opening the load and reps form. Keep the existing Session editor and timer flow.
3. After Start clears the planned marker, resolve [suggestions](../../../src/features/workouts/sets/set-prefill.ts) when each set draft opens. Avoid copying suggestions into pending sets or Templates. Keep the existing preference as the only control.
4. Isolate the change to old Template storage. An obsolete Template file must never prevent Sessions or Exercise Data from loading. Reject unsupported backups before replacing current data.

## Verification

- Extend [copy coverage](../../../tests/unit/features/workouts/copy-to-template.test.ts) for both directions, duplication, repeated exercises, fresh IDs, side order, empty sets and omission of all measurements. Check new Template round trips and isolation from older Sessions and Exercise Data.
- On Android, copy and duplicate a workout, create a Session and perform the second set first. Verify that the next draft uses the latest completed result, remaining sets stay pending and the Template stays unchanged. Repeat with prefill off and with no prior results.
