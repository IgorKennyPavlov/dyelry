# Move workout data to persistent storage

## Change

Suggested commit title `Move saved workout data to persistent storage`.

## Implementation Notes

- In the [storage adapter](../../../../../src/store/persistent-store/file-system.ts), use a dedicated folder under `Paths.document` and keep the existing store key and JSON filename layout beneath it. Use the [store keys](../../../../../src/store/keys.ts) to recognize the user index and the default and per-profile workout stores. Resolve paths from the key captured for each operation so switching profiles cannot redirect an in-flight write.
- Run relocation on upgrade before the stores hydrate or create empty files. Include all recognized legacy store files, including inactive profiles. Use the known default keys and recognize legacy per-profile directories only when they contain the corresponding store file. Share the relocation run across storage calls that start together.
- Resolve storage before creating an empty file. If a document file exists, use it as the authoritative source and report read or validation errors through the current storage flow. If only a legacy cache file exists, validate the appropriate store payload and stage a copy in the document folder. Verify the copy before publishing it as the live file. Serialize access for that key while the copy is in progress and keep the cache file available until publication succeeds. Treat an absent document file and absent legacy file as a fresh store.
- Preserve the JSON bytes and version during relocation. Use the version-aware reader from the workout format migration where available and leave any version conversion to that reader. Handle the user index according to its own store format.
- Surface failed relocation during [hydration](../../../../../src/global/hooks/use-hydrated.ts). Block ordinary writes for the affected key until relocation succeeds or the user explicitly restores it from a backup. A retry should reuse a completed document file and recover from an incomplete staged copy.
- Keep the [ImpEx flow](../../../../../src/components/impex.tsx) and [profile deletion](../../../../../src/components/user-selector/user-list-item.tsx) on the same storage adapter. Imports should publish to the document folder and exports should read the authoritative file. During confirmed deletion, remove the exact legacy files before completing deletion of the document files and user index entry so old data cannot reappear. Limit cleanup to recognized store keys for that profile.
- Test relocation in a build that can access the original cache files. Expo File System `19.0.23` changes the cache and document paths in Android Expo Go. Validate Expo Go and DYELry’s standalone app separately. Use backup import and export when data has to cross app containers. [SDK 54 File System changelog](https://github.com/expo/expo/blob/sdk-54/packages/expo-file-system/CHANGELOG.md)

## Validation

- Cover a fresh install, a legacy user index, default stores, and two profiles including one whose name contains spaces. Confirm a cache-only store is copied intact, an existing document file wins over an older cache file, and importing, exporting, and switching profiles use the right keys.
- Exercise malformed legacy data, an interrupted or failed copy, and concurrent reads or writes for one key. Verify the original remains intact, failure is reported, ordinary writes cannot replace it with an empty store, and retry succeeds once the failure is resolved.
- Upgrade a disposable seeded Android installation in place. Compare saved records and the selected profile after restart. Clear only the cache in that installation before opening the second profile and verify that both profiles’ records still load. Exercise backup import and export and confirmed profile deletion, including a leftover legacy copy.
- Run `bun run check`.
