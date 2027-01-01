# Focus the screen on the set timer

The [timer](../../../src/app/sessions/set-timer/timer-attempt.tsx) fills the screen at every width. It shows Back, the exercise, set number, elapsed time and one large Start or Stop button inside the system insets. The [route controls tab visibility](2026-12-07-derive-tab-bar-visibility-from-route.md).

## Manual timing

- [Set selection](../../../src/app/sessions/set-timer/timer-state.ts) follows the [exercise history](2026-12-27-navigate-workout-details.md). An omitted ID adds a set on successful Start. A planned set retains its ID and details and clears its planned marker on successful Start. A running set blocks other starts on that exercise. Missing and finished targets show an unavailable state with Back.
- The clock derives elapsed time from the persisted start on focus, foreground and each active second. It displays minutes and seconds, adding hours at 60 minutes. Back leaves the interval resumable.
- By default Stop opens a cancelable confirmation. Settings can disable the prompt. [Guided sequences](2026-12-31-compose-workouts-from-templates.md#follow-or-end-a-sequence) can defer details after a successful Stop. Cancel continues the interval. Confirmation records the end and [replaces the timer with that set's details after a successful write](2026-12-07-navigate-after-successful-workout-writes.md). Failed writes allow retry. Actions recheck the current set before writing.

## Verification

[Unit tests](../../../tests/unit/app/sessions/set-timer/timer-state.test.ts) cover target selection, overlapping starts and long intervals.

General verified Android on the Fold7 cover, at 320 dp and unfolded, with English in Dark, enlarged Russian in Light, gesture and three-button navigation, and the corrected Dark Back tint.

- Long intervals resumed. A running exercise blocked an idle route. Back, foreground refresh, rapid Start and Stop taps, canceled Stop, delayed confirmation and replacement with the correct details passed.
- Denied start and finish preserved stored bytes and allowed retry. A copied right-side set retained its ID, side, weight and reps. Its planned flag cleared only on successful Start. Its end timestamp followed confirmation by 130 ms.
- A new Dead hang retained one ID and start through unfolding and folding.

iOS and TalkBack audio remain unverified.
