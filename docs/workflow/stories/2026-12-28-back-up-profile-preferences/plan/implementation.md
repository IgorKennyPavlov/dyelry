# Implementation plan

1. Define a versioned Profile preferences JSON file with a dedicated collection key. Reuse the [target validation](../../../../../src/store/persistent-store/weekly-targets.ts) for stable muscle IDs, integral ranges and tension in seconds. Require an explicit targets object, allowing an empty one. Keep the internal [user index](../../../../../src/store/persistent-store/users-json.ts) private.
2. Add export and confirmed import to [ImpEx](../../../../../src/features/impex/impex.tsx) using the existing picker, share sheet and localized confirmation pattern. Bind the operation to the initiating profile. Validate once and use that snapshot on confirmation.
3. Update only the destination preferences through the [profile store](../../../../../src/store/persistent-store/users-store.ts). Preserve other entries and active selection, use the existing recoverable index write and publish only on success.
4. Test round trips, clearing through an explicitly empty backup, invalid bounds and IDs, wrong files, cancellation, changed source files, profile switching, deletion and recreation, failed writes and retry. Compare the other profile and all three workout files before and after.
5. Run `bun run check`, `bun test` and `git diff --check`. Check local links. Use synthetic data on Android at Fold7 cover width and 320 dp with enlarged text. Verify both languages, the native picker and share flow, confirmation, refreshed weekly map and persistence after relaunch. Follow the [redesign checks](../../../README.md#redesign-checks) and record iOS results when available.

[Story](../README.md)
