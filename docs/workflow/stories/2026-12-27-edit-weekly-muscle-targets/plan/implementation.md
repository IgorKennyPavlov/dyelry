# Edit weekly muscle targets

1. Define a sparse set of ranges by stable [muscle](../../../../../src/global/constants.ts) and metric. Store durations in seconds. Use profile-owned local preferences, separate from workouts and ImpEx. Review [profile lifecycle](../../../../../src/store/persistent-store/users-store.ts) and [deletion recovery](../../../../../src/store/persistent-store/store-files.ts) before choosing the smallest reliable persistence change. Preserve legacy profile data, including sign-out and failed deletes.
2. Keep one editor in the selected detail. Use TanStack Form, localized units and a Zod boundary at Save. Reject non-finite values, invalid seconds and reversed bounds. Show errors at the field or action. Preserve edits when saving fails. Explicit removal affects just the displayed range. Keep the keyboard clear of Save.
3. Bind the draft to the original owner, muscle and metric. Prevent stale publication after navigation, switching profiles, deletion or failed reads. A failed target read must leave workout data available and must not overwrite an unreadable preference with defaults.
4. Cover legacy profiles, reload, independent edits, equal bounds, time conversion, invalid inputs, removal, profile isolation, deletion with name reuse and write failure in Bun. On the disposable emulator save different goals for the same muscle in two profiles. Verify Back, keyboard, canceled and failed writes, restart, deletion and removal. Check existing backups and workout bytes stay intact.

Run the [redesign checks](../../../README.md#redesign-checks). Document where local targets live and their backup boundary in the spec.

[Story](../README.md)
