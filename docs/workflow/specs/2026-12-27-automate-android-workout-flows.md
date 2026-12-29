# Automate Android workout flows on the Fold7 emulator

The [Bun runner](../../../tests/e2e/android.ts) uses ADB, Android accessibility nodes and synthetic local files. [Build and run instructions](../../../README.md#development-workflow) use an English API 36 ARM64 disposable Fold7 emulator. The [builder](../../../tests/e2e/build.ts) isolates the checkout and QA application ID. Only that build enables fixture access.

Before clearing QA storage, verify the explicit emulator serial, AVD name, boot state, locale, application ID, APK hash and sandbox access. Each case resets the QA profile, display size, font scale and theme. The emulator is disposable. A failure records the step, labels, screenshot, hierarchy, logs and revision in a temporary directory. Inspect the evidence and stop the owned AVD after testing.

[Device controls](../../../tests/e2e/device.ts) use Bun to run ADB and parse the UI Automator XML. The [scenarios](../../../tests/e2e/flows.ts) select [synthetic fixtures](../../../tests/e2e/fixtures.ts) and run once per width by default. The device suite runs separately from `bun test`.

## Scenarios

- Copy a saved Session while its title has an unsaved edit. Start from a fresh Library and from Exercises. Verify the selected Templates list, exactly one saved copy, fresh planned structure and return to the draft.
- Cancel deletion and compare the saved Session after a cold start. Search beyond the first ten Templates, open the matching row and return with Android Back.
- Correct an assisted set from the warning list. Verify the persisted measurements, cancel conversion, then confirm it and check the ordinary weight after restart. Use a storage check while the rest timer is running. Scroll clipped controls into view before tapping.
- Leave a dirty Session editor for Progress. Use Android Back to restore the draft. Check Cancel and Discard and verify the saved title.
- Open a negative-load set from Progress and return to Volume. Inspect its exercise chart and use Android Back to return to the list, then Sessions.
- Change the period and muscle metric in Progress. Open an exercise from search, visit an empty period and return to the selected row with the search intact.
- Review an unassigned exercise. Back returns to the chart. Assigning the last missing muscle returns to the updated exercise list.

## Verification

On the Fold7 cover and a 320 dp display with enlarged text all five flows passed twice against the app source at [`acd184c`](https://github.com/IgorKennyPavlov/dyelry/commit/6417519a2a28c4516c8a7cfbb076e1fc3c061dc2 "Same files at 6417519a2a") (20 passes). The serial guard also rejected a non-emulator target before setup. The former navigation action failed on selected Exercises when Templates was expected. The corrected isolated copy and search flows passed. Bodyweight conversion passed on both widths. Touch comfort, appearance, TalkBack and iOS require separate checks.
