# Rename and merge exercises

I used "Bench" for months before settling on "Bench press". I want to fix the name once, see the whole history together and keep every set I recorded. When two names have different Exercise Data, I want to see the differences and choose what to keep.

## Scope

Use the exact exercise title in the current profile. Keep editing a [single occurrence](../../../../src/app/workouts/exercise-editor/exercise-editor-screen.tsx) available for a correction that applies only to one workout.

Offer a separate profile-wide action from [Library > Exercises](../../specs/2026-12-27-search-workout-library.md#exercises) through the existing [Exercise Data editor](../../specs/2026-12-27-redesign-exercise-data.md). Preview the old and new names and how many occurrences, Sessions and Templates will change. Include program steps when [Programs](../2026-12-28-share-training-programs/README.md#exercise-data-and-conflicts) are available.

- **Unused name.** Rename all matching occurrences and move their Exercise Data to the new title. Keep unconfigured exercises unconfigured.
- **Existing name.** Offer an explicit merge with a chance to cancel. Combine the histories under the destination title. If both names occur in the same workout, keep both entries, each with its own ID, order, sets, results, timing and notes.
- **Different Exercise Data.** Show both configurations together, highlight differences with text and let the lifter choose before applying anything. Explain possible changes to past Progress reports. Protect existing measurements, including [structured bodyweight loads](../../specs/2026-12-28-configure-bodyweight-exercises.md#turning-off-bodyweight-tracking).

Build the comparison here first. A program import can later reuse it to compare the recipient's settings with the author's. Choosing "Keep both" during import creates a separate incoming name. Only a deliberate later merge should combine its history with an existing movement.

## Acceptance direction

- Rename "Bench" to an unused title across several Sessions and Templates. Reopen the profile and verify that Library, previous results, prefill and Progress use the new title. Leave "Bench press", comments containing "Bench" and other profiles untouched.
- Merge "Bench" into "Bench press" with both in one Session. A recorded 60 kg x 8 and 80 kg x 6 remain two sets with the original times and loads. Neither disappears or counts twice.
- Compare conflicting settings, cancel and verify that both histories and definitions remain unchanged. Complete a compatible merge and verify the chosen data and any report changes after restart.
- Fail or interrupt a write. Recover the entire original state or the confirmed result together. Never leave rewritten titles pointing to the wrong definition.

[Open questions](questions.md) | [Preliminary implementation plan](plan/implementation.md) | [Active stories](../../README.md#active-stories)
