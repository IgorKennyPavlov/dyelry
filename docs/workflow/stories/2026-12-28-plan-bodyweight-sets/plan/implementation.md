# Simplify workout Templates

## Implementation

1. Limit Template sets to identity and applicable side in the [workout format](../../../../../src/store/persistent-store/workout-json.ts), [copy to Template](../../../../../src/features/workouts/copy-to-template.ts) and [copy to Session](../../../../../src/features/workouts/copy-template-to-session.ts). Use the existing ordered set entries for set count. Mark new Session entries as planned. Leave measurements absent so they remain eligible for prefill.
2. Simplify [Template set entry](../../../../../src/features/workouts/exercises/exercise.tsx). Allow adding and removing sets and assigning sides without opening the load and reps form. Keep the existing Session editor and timer flow.
3. After Start clears the planned marker, resolve [suggestions](../../../../../src/features/workouts/sets/set-prefill.ts) when each set draft opens. Avoid copying suggestions into pending sets or Templates. Keep the existing preference as the only control.
4. Isolate the change to old Template storage. An obsolete Template file must never prevent Sessions or Exercise Data from loading. Reject unsupported backups before replacing current data.

## Verification

- Extend [copy coverage](../../../../../tests/unit/features/workouts/copy-to-template.test.ts) for both directions, duplication, repeated exercises, fresh IDs, side order, empty sets and omission of all measurements. Check new Template round trips and isolation from older Sessions and Exercise Data.
- On Android, copy and duplicate a workout, create a Session and perform the second set first. Verify that the next draft uses the latest completed result, remaining sets stay pending and the Template stays unchanged. Repeat with prefill off and with no prior results.

[Story](../README.md)
