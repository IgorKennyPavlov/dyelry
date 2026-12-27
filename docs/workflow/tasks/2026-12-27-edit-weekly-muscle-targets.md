# Edit weekly muscle targets

I want to choose the muscles and measures I care about. Logging workouts and reading totals must work without configuring any goals.

## Scope and acceptance

- From the current muscle detail, add, edit or remove one optional weekly range for Sets, Volume or Tension. Changing a range leaves every other muscle and metric untouched. Start with no targets. The mockup's numbers are examples.
- Show the selected muscle, metric and unit. Accept whole sets, kg·reps and minute/second durations. Allow an exact target and a zero minimum. The maximum must be positive and at least the minimum. Seconds must be between 0 and 59.
- Cancel and Android Back leave stored values intact. Invalid or failed saves keep the draft available for correction. A successful save or removal is visible immediately and survives relaunch.
- Keep ranges private to the active local profile. Switching users must never show or save another profile's values. Deleting and recreating a profile must start fresh. Keep existing workout stores and three backup formats unchanged. No suggested targets or automatic conversion between metrics.

Requires item 2 in the [Progress redesign](../README.md#progress-redesign). This can proceed independently of the map.

## Implementation and verification

1. Define a sparse set of ranges by stable [muscle](../../../src/global/constants.ts) and metric. Store durations in seconds. Use profile-owned local preferences, separate from workouts and ImpEx. Review [profile lifecycle](../../../src/store/persistent-store/users-store.ts) and [deletion recovery](../../../src/store/persistent-store/store-files.ts) before choosing the smallest reliable persistence change. Preserve legacy profile data, including sign-out and failed deletes.
2. Keep one editor in the selected detail. Use TanStack Form, localized units and a Zod boundary at Save. Reject non-finite values, invalid seconds and reversed bounds. Show errors at the field or action. Preserve edits when saving fails. Explicit removal affects just the displayed range. Keep the keyboard clear of Save.
3. Bind the draft to the original owner, muscle and metric. Prevent stale publication after navigation, switching profiles, deletion or failed reads. A failed target read must leave workout data available and must not overwrite an unreadable preference with defaults.
4. Cover legacy profiles, reload, independent edits, equal bounds, time conversion, invalid inputs, removal, profile isolation, deletion with name reuse and write failure in Bun. On the disposable emulator save different goals for the same muscle in two profiles. Verify Back, keyboard, canceled and failed writes, restart, deletion and removal. Check existing backups and workout bytes stay intact.

Run the [redesign checks](../README.md#redesign-checks). Document where local targets live and their backup boundary in the spec.
