# Guide program recording

[Targets](../../../src/app/workouts/prescription-text.tsx) stay visible beside actual entry. [Cue timing](../../../src/app/workouts/cues.ts) uses absolute times, distinct bounds and the active rest interval. [Workout cues](../../../src/app/workouts/workout-cues.tsx) cancel obsolete timers. On Android, enabling cues loads two local cowbell clips with Expo Audio. A single hit marks an exact or one-sided target, a lower bound or the end of rest. A double hit marks the second distinct bound. The whole double hit plays from one file. Cues default to off and mix with other audio.

See the [full behavior](2026-12-28-share-training-programs.md#timed-sets-and-audible-cues) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Cue tests](../../../tests/unit/app/workouts/cues.test.ts) cover deadlines, one-sided ranges and rest eligibility. On a disposable Fold7 API 36 emulator, the hold continued past both the 3 and 6 second targets until manual Stop. A single hit marked the end of the 4 second rest. Android reported 11,040, 16,560 and 11,040 frames at 24 kHz in both layouts. The first two clips started 3.002 seconds apart at 411 dp and 3.000 seconds apart at 320 dp. These checks verify playback timing. The emulator's audio output was disabled.
