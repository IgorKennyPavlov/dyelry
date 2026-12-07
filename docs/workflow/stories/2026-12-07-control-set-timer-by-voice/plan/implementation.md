# Implementation plan

## Timer and voice control

1. Update the existing timer flow for taps first. Start saves the start time before showing the running state. Capture the proposed stop time on the Stop action. Open the existing confirmation with that captured time. Confirm writes it once and opens the set editor after a successful save. Cancel or dismiss discards the proposed stop and continues from the saved start. On write failure, preserve the running set and use the existing recovery behavior. [Session timer](../../../../../src/features/workouts/session/timer.tsx) · [Workout write outcomes](../../../specs/2026-12-07-navigate-after-successful-workout-writes.md)
2. Prototype a foreground, opt-in listener on the session timer. **GO** invokes the same Start action while the timer is ready. **STOP** invokes the same Stop action while it is running. Ignore duplicates and commands for the other state. Pause listening during confirmation and resume after cancellation if voice control is still armed. Show when the mic is listening, release it when the timer leaves the foreground, and keep touch controls available. Prototype on the actual Android phone and earphones before choosing the recognition implementation. Android’s general speech service is designed for bounded recognition sessions and provides a separate on-device option where available. [Android SpeechRecognizer](https://developer.android.com/reference/android/speech/SpeechRecognizer) · [Android audio input routing](https://developer.android.com/reference/android/media/AudioRecord)
3. Record command-to-action delay and missed, false, and duplicate triggers during real gym use. Check the phone mic and the actual earphone mic with the phone at the distance used during training. Run these checks with a light load or empty bar before relying on voice while handling a working set.

## Isolated recording experiment

Use a dedicated experiment branch for temporary recording on the set-start screen. Capture only during explicitly armed test sessions. Keep diagnostic clips in local experiment storage outside Git and attach command and timer event times so recognition errors can be investigated. Set clip boundaries and a deletion point before collecting gym audio. The experiment can inform the recognition and feedback design.

Build the production implementation as clean commits from `main`. Review the complete history and diff proposed for integration and check that experiment commits are outside its ancestry. Production uses live mic input for command recognition and discards the audio after processing. Verify that the release build follows the same boundary. Use the dedicated branch only for the recording experiment and its cleanup.

## Verification

- Run `bun run check` and the affected Bun tests. Cover start and stop timestamps, confirmation, cancellation, and failed saves.
- Use Android as the required native check and record iOS results when available.
- Exercise GO and STOP, tap fallback, delayed confirmation, cancellation, retries after write failure, repeated commands, mic permission denial, loss of the selected mic route, and leaving the timer. Record measured gym results before selecting a production voice configuration.

[Story](../README.md) · [Open questions](../questions.md)
