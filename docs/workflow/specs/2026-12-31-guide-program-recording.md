# Guide program recording

[Targets](../../../src/app/workouts/prescription-text.tsx) stay visible beside actual entry. [Cue timing](../../../src/app/workouts/cues.ts) uses absolute times, distinct bounds and the active rest interval. [The app](../../../src/app/workouts/use-workout-cues.ts) cancels obsolete timers. [Android tones](../../../plugins/with-android-cues.ts) are optional and request no extra permission.

See the [full behavior](2026-12-28-share-training-programs.md#timed-sets-and-audible-cues) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Cue tests](../../../tests/unit/app/workouts/cues.test.ts) check deadlines and cancellation. The emulator verifies that a hold continues past the upper bound until Stop. Android media metrics logged three tone starts per layout, two for the 3 to 6 second hold and one during rest. The first two were 2.999 seconds apart on both layouts. Sound quality needs an audible device.
