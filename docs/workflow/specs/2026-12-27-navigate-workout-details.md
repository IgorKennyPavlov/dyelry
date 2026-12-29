# Navigate exercises and sets in a workout

On phones, a Session or Template opens its exercise list. Each exercise opens its own sets. Back returns to the parent. The user chooses when to switch exercises. Routes use IDs so repeated titles stay independent.

## Exercises

[Workout detail](../../../src/app/workouts/workout-detail/workout-detail.tsx) offers title search above ten exercises. [Rows](../../../src/app/workouts/workout-detail/exercise-list-item.tsx) show Session duration and applicable kg/min from completed work or the Template's planned set count. The pencil opens the [editor](../../../src/app/workouts/exercise-editor/exercise-editor-screen.tsx) for that entry alone.

Users type a title or choose a [suggestion](../../../src/app/workouts/exercise-editor/use-all-session-data.ts) from Sessions and Templates. Comments are optional. Save rejects blank titles. Comment edits preserve the original title. Successful creation opens the exercise, an update returns to the workout and deletion requires confirmation. Failed writes keep the draft open.

## Sets

[Exercise detail](../../../src/app/workouts/exercise-detail/exercise-detail.tsx) offers number or status filtering above ten sets. [Rows](../../../src/app/workouts/exercise-detail/set-list-item.tsx) show the original number, load, applicable reps, duration, side, rest and color-coded effort when available. [Set history](../../../src/app/workouts/exercise-detail/set-history.ts) calculates rest before filtering from the end to the next chronological start across exercises in the same Session. Only the latest recorded activity across Sessions can show live rest. Unstarted copies do not interrupt it.

The main action prioritizes a running set, then missing details, then a planned set, even through filters. A stopped set needs details until weight and applicable reps are defined. Imported nulls count as defined. New Session sets open the idle timer. Planned and running rows open their timer by ID. Finished rows and Template sets open details directly.

Builds on [weekly sessions](2026-12-27-browse-weekly-sessions.md) and [Library search](2026-12-27-search-workout-library.md).

## Verification

General checks on the Fold7 cover and at 320 dp include English and Russian, dark and light themes, scaled text and a live font scale change. The post-rebase check confirms dark search hint contrast.

- A blank Session supports selecting a Bench suggestion, retrying a denied Add with intact stored bytes, opening the separate pencil, canceling deletion and navigating Back. Copied exercises with repeated titles open independently. Template sets open details directly.
- A 13-exercise list supports filtering for Bench press. In a 12-set list, set #12 remains reachable and retains 1 min 6 s rest when filtered. Checks include a timed hang, both sides, an unrated row, running set resume and the planned set idle timer.

iOS and TalkBack audio remain unverified.
