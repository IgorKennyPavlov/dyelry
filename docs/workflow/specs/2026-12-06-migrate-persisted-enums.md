# Replace workout enums and migrate saved data

Sessions, templates, and Exercise Data load version 0 and version 1 files. Loading a version 0 store upgrades it in place. ImpEx accepts either version and exports version 1, including when a store has never been edited. [Workout decoder](../../../src/store/persistent-store/workout-json.ts) [Import and export](../../../src/store/persistent-store/file-system.ts)

## Version 1 contract

A file contains `version: 1` and a `state` object. The expected collection is `state.sessions` or `state.templates` for an array, or `state.exerciseData` for an object keyed by exercise title. An empty version 0 local placeholder with `state: {}` becomes the corresponding empty collection. A backup must contain the expected collection.

Set values and distribution keys use the following exact, locale-independent strings. Ordered TypeScript catalogs drive the pickers, and translations provide the display labels. ESLint rejects `enum` and `const enum` declarations. [Catalogs](../../../src/global/constants.ts) [ESLint configuration](../../../eslint.config.js)

| Persisted field | Version 0 to version 1 mapping |
| --- | --- |
| Set `feels` | `1` → `LikeNothing`, `2` → `Easy`, `3` → `Ok`, `4` → `Hard`, `5` → `Failed` |
| Set `side` | `0` → `Left`, `1` → `Right` |
| `loadingDistribution` key | `"0"` → `Pecs`, `"1"` → `FrontDelts`, `"2"` → `SideDelts`, `"3"` → `RearDelts`, `"4"` → `Bis`, `"5"` → `Tris`, `"6"` → `Forearms`, `"7"` → `Abs`, `"8"` → `Obliques`, `"9"` → `UpperTraps`, `"10"` → `LowerTraps`, `"11"` → `Lats`, `"12"` → `Erectors`, `"13"` → `Quads`, `"14"` → `Hams`, `"15"` → `Glutes`, `"16"` → `Abductors`, `"17"` → `Adductors`, `"18"` → `Calves` |

Migration preserves omitted side and feel fields, sparse percentages, IDs, timestamps, and unrelated data. Session `start` and `end` fields retain the existing `{"revivingType":"data","value":"<timestamp>"}` encoding. Wrapped and bare timestamps in session backups revive as dates. Version 1 preserves the legacy writer’s JSON `null` for unavailable weights, reps, muscle percentages, and body-weight rates. Editors show those values as blank and preserve them through unrelated saves. [Workout types](../../../src/global/types.ts) [Set editor](../../../src/components/session/exercise/set/set-editor.tsx) [Exercise Data editor](../../../src/components/exercise-data/exercise-data-editor.tsx)

Weekly stats assign left and right set load to their respective sides and apply unsided set load to both sides. An unavailable weight, rep count, or muscle percentage contributes zero load. An absent or unavailable body-weight rate defaults to 100%. An explicit 0% produces zero load. [Weekly totals](../../../src/components/stats/weekly-stats.ts)

## Validation and recovery

The same decoder checks local files, imports, and exports. Each file must use the representation for its declared version. The decoder rejects malformed envelopes, invalid collection shapes, unsupported versions, and unknown feel, side, or muscle values. It checks for duplicate keys in the original JSON, including escaped spellings of the same key, before parsing can discard a value. Rejection identifies the affected store or import and preserves the source file and any previously loaded data for that key. A failed local load blocks ordinary saves for that store key until a successful reload or a valid replacement import. [Workout decoder](../../../src/store/persistent-store/workout-json.ts) [Store persistence](../../../src/store/persistent-store/create-workout-store.ts)

Authoritative files live at `Paths.document/dyelry/<key>/<key>.json`. Default keys match the collection names. Per-profile keys append the username with spaces replaced by underscores. File operations stay bound to the key they started with. An import updates live state only when its profile is still active. [Persistent storage contract](2026-12-06-move-workout-data-to-documents.md) [Store keys](../../../src/store/keys.ts) [Hydration](../../../src/global/hooks/use-hydrated.ts)

Replacement writes and verifies a sibling `<key>.pending` file, moves the current file to `<key>.previous`, then installs the staged file at the vacant destination. This sequence uses Expo’s move behavior without requiring overwrite support. When the current file is absent after an interruption, the next read uses the previous file. A failed install attempts immediate restoration and leaves the previous file available if restoration fails. [File replacement](../../../src/store/persistent-store/store-files.ts)

## Verification

- `bun run check` and all 76 Bun tests passed, including 39 migration tests covering all mappings, null and zero metrics, invalid data, duplicate keys, account switches, recovery, and version 0 and version 1 backup round trips. ESLint rejected both TypeScript enum declaration forms. The worktree exported an Android Hermes bundle. [Migration tests](../../../tests/workout-migration.test.js)
- Disposable Expo Go fixtures on `emulator-5554` verified the default store and two profiles, restart, recovery from a previous file, both side edits, template and Exercise Data editing, and weekly totals. A separate fixture verified that unrelated edits preserved null values in all three stores and that a 0% rate reduced the Pecs total from 40 kg to 0 kg.
- Android ImpEx imported version 0 and version 1 session backups while preserving the source files byte for byte. The file handed to the share chooser contained version 1 and the expected `Left` and `Easy` strings. The emulator had no compatible share receiver. Automated export round trips covered all three stores.
