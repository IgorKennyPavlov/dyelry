# Automate Android workout flows on the Fold7 emulator

The [standalone runner](../../../tests/e2e/android.py) uses ADB, Android accessibility nodes and synthetic local files. [Build and run instructions](../../../README.md#development-workflow) use an English API 36 ARM64 disposable Fold7 emulator. The [builder](../../../tests/e2e/build.sh) isolates the checkout and QA application ID. Only that build enables fixture access.

Before clearing QA storage, verify the explicit emulator serial, AVD name, boot state, locale, application ID, APK hash and sandbox access. Each case resets the QA profile, display size, font scale and theme. The emulator is disposable. A failure records the step, labels, screenshot, hierarchy, logs and revision in a temporary directory. Inspect the evidence and stop the owned AVD after testing.

## Scenarios

- Copy a saved Session while its title has an unsaved edit. Start from a fresh Library and from Exercises. Verify the selected Templates list, exactly one saved copy, fresh planned structure and return to the draft.
- Cancel deletion and compare the saved Session after a cold start. Search beyond the first ten Templates, open the matching row and return with Android Back.
- Correct an assisted set from the warning list. Verify the persisted measurements, cancel conversion, then confirm it and check the ordinary weight after restart. Use a storage check while the rest timer is running. Scroll clipped controls into view before tapping.

## Verification

On the Fold7 cover and a 320 dp display with enlarged text all five flows passed twice against the app source at [`acd184c`](https://github.com/IgorKennyPavlov/dyelry/commit/5871f08054aa0aa7ed02b8cf5902733a1840560e "Same files at 5871f08054") (20 passes). The serial guard also rejected a non-emulator target before setup. The former navigation action failed on selected Exercises when Templates was expected. The corrected isolated copy and search flows passed. Bodyweight conversion passed on both widths. Touch comfort, appearance, TalkBack and iOS require separate checks.
