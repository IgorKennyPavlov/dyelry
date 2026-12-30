# Selective backup and restore

[Export and Import](../../../src/app/profiles/profile-menu.tsx) open from the profile menu. Cleanup lives under [Settings](../../../src/app/settings/settings-screen.tsx) > [Manage data](../../../src/app/settings/manage-data-screen.tsx). Only an active profile can open these screens.

## Portable file

[Export](../../../src/app/impex/export-screen.tsx) selects every readable collection by default. It writes one indented JSON file named `DYELry-<safe display name>-YYYY-MM-DD.json` using the local export date. The [codec](../../../src/store/backup.ts) uses `format: "DYELry"`, `version: 1`, a UTC `exportedAt` timestamp and a `collections` object. The format stays the same for a single selection.

| Key | Payload | Count or preview |
| --- | --- | --- |
| `sessions` | Versioned [Sessions envelope](../../../src/store/workout-json.ts) | Sessions |
| `templates` | Versioned Templates envelope | Templates |
| `exerciseData` | Versioned Exercise Data envelope | Exercise titles |
| `preferences` | Version 1 with explicit `weeklyTargets` | Configured muscle and metric pairs |
| `settings` | Version 1 with appearance, language and prefill | Values shared by every profile |

Empty selected collections remain explicit. Omitted keys leave the corresponding destination untouched. No profile list, local profile ID, active sign-in or other profile data travels with the file. [Target ranges](2026-12-27-edit-weekly-muscle-targets.md) retain their stable muscle IDs, integral bounds and seconds for tension.

## Import preview

The [picker](../../../src/store/file-system.ts) captures the active UUID and reads the user's selected file once. Import accepts supported single-collection workout exports as well as the portable format. Malformed JSON, unsupported outer versions and unrecognized formats stop before confirmation.

The [preview](../../../src/app/impex/import-screen.tsx) shows the filename, available date and receiving profile. Each [collection row](../../../src/app/impex/collection-row.tsx) compares local and incoming values. Missing or invalid collections are disabled. Valid siblings remain usable. An empty incoming collection starts unchecked if it would clear existing or unreadable local data.

[Confirmation](../../../src/app/impex/backup-selection.tsx) lists the selected replacements and warns about clears, omitted weekly targets and shared settings. Selecting nothing disables the action. Each selected collection replaces its destination in full. Cancel preserves the source and all local data.

## Atomic replacement

The [restore operation](../../../src/store/restore.ts) checks the captured UUID again, prepares live values from the validated preview, then stages and verifies the selected files in one [transaction](2026-12-30-isolate-profile-storage.md#first-launch-and-recovery). A failed or interrupted batch restores previous files and removes newly created ones. Only a committed batch updates live workout stores, targets and shared settings. A new profile with the same name has a different ID.

Manage data shows the four profile collections. Each trash button requests confirmation for that name and collection. Cancel or a profile change prevents deletion. App settings stay intact. [Raw recovery](../stories/2026-12-30-recover-unreadable-workout-files/README.md) is separate from portable backups.

## Verification

[Integration tests](../../../tests/integration/workout-migration.test.ts) exercise combinations of selected keys, partial corruption, unsupported versions, empty replacements, interrupted publication of each selected file, retry, profile changes and clears. The [Fold7 flow](../../../tests/e2e/flows.ts) takes a copy from the native share flow, clears Templates, selects that document through Android, checks cancellation and confirms the restored templates after a restart. It compares the untouched Sessions with the original synthetic fixture.

The standalone Android QA release used `6f3cdca`, with the same app source and dependencies as `ef9e09a` after stacking the branches. All 11 cases passed at both 411 dp dark and 320 dp light with larger text on a disposable API 36 Fold7. The last two narrow cases used the updated navigation bar check after the original runner missed the prefill switch.

A synthetic five-collection import left Sessions unchecked because the backup was empty for that collection. After restart the existing set showed in range on the weekly map. The restored settings used Russian, System appearance and disabled prefill. The profile had one template and three targets. A second emulator shared all five collections through a local Android receiver. The system picker imported that file into a newly created profile with a different name and UUID. All five persisted payloads matched the source after restart. Local checks, 284 Bun tests, Markdown links and whitespace checks passed. iOS was not run.

[Workflow](../README.md#profile-storage-and-impex)
