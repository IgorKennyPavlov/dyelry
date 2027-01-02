# Selective backup and restore

[Export and Import](../../../src/app/profiles/profile-menu.tsx) open from the profile menu. Cleanup lives under [Settings](../../../src/app/settings/settings-screen.tsx) > [Manage data](../../../src/app/settings/manage-data-screen.tsx). Only an active profile can open these screens.

## Portable file

[Export](../../../src/app/impex/export-screen.tsx) selects every readable collection by default. It writes one indented JSON file named `DYELry-<safe display name>-YYYY-MM-DD.json` using the local export date. The [codec](../../../src/store/backup.ts) uses `format: "DYELry"`, `version: 1`, a UTC `exportedAt` timestamp and a `collections` object. The format stays the same for a single selection.

| Key | Payload | Count or preview |
| --- | --- | --- |
| `sessions` | Version 3 [Sessions envelope](../../../src/store/workout-json.ts) | Sessions |
| `templates` | Version 3 Templates envelope | Templates |
| `exerciseData` | Version 3 Exercise Data envelope | Exercise titles |
| `programs` | Version 3 [Programs](2026-12-28-share-training-programs.md#sharing-and-backup) envelope with Next and Taken | Programs |
| `settings` | Version 1 with appearance, language, prefill and optional Stop, cue, Gamification and refresh choices | Values shared by every profile |

Empty selected collections remain explicit. Omitted keys leave the corresponding destination untouched. No profile list, local profile ID, active sign-in or other profile data travels with the file. The retired `preferences` key makes the file invalid. Remove that key from a separate copy before importing. A [Progress report](2027-01-01-share-progress-reports/README.md) is a separate format. Refresh rebuilds XP and medals from the restored data.

The backup version describes the container. Each collection has its own version. For example, a backup containing only Sessions looks like this.

```json
{
  "format": "DYELry",
  "version": 1,
  "exportedAt": "2026-12-30T10:00:00.000Z",
  "collections": {
    "sessions": {
      "version": 3,
      "state": { "sessions": [{ "id": "example", "title": "Upper body" }] }
    }
  }
}
```

## Import preview

The [picker](../../../src/store/file-system.ts) captures the active UUID and reads the user's selected file once. The picker also recognizes [standalone Programs](2026-12-28-share-training-programs.md#import-and-revisions) and routes them to their own preview. Standalone workout files, including raw copies from local storage, cannot open a preview. Malformed JSON, unsupported outer versions and unrecognized formats stop before confirmation.

The [preview](../../../src/app/impex/import-screen.tsx) shows the filename, export date and receiving profile. Each [collection row](../../../src/app/impex/collection-row.tsx) compares local and incoming values. Missing or invalid collections are disabled. An unsupported workout version disables only that collection. Valid siblings remain usable. An empty incoming collection starts unchecked if it would clear existing or unreadable local data.

[Confirmation](../../../src/app/impex/backup-selection.tsx) lists the selected replacements and warns about clears and shared settings. Selecting nothing disables the action. Each selected collection replaces its destination in full. Cancel preserves the source and all local data.

## Atomic replacement

The [restore operation](../../../src/store/restore.ts) checks the captured UUID again, prepares live values from the validated preview, then stages and verifies the selected files in one [transaction](2026-12-30-isolate-profile-storage.md#first-launch-and-recovery). A failed or interrupted batch restores previous files and removes newly created ones. Only a committed batch updates live workout stores and shared settings. A new profile with the same name has a different ID.

Manage data shows the four profile collections. Each trash button requests confirmation for that name and collection. Cancel or a profile change prevents deletion. App settings stay intact. [Raw recovery](2026-12-30-recover-unreadable-workout-files.md) is separate from portable backups.

## Verification

[Integration tests](../../../tests/integration/workout-migration.test.ts) exercise combinations of selected keys, partial corruption, unsupported versions, empty replacements, interrupted publication of each selected file, retry, profile changes and clears. The [Fold7 flow](../../../tests/e2e/flows.ts) takes a copy from the native share flow, clears Templates, checks that Android Import rejects the standalone Templates payload without changing local data, selects the portable document, checks cancellation and confirms the restored templates after a restart. It compares the untouched Sessions with the original synthetic fixture.

On `80d907a`, 281 Bun tests passed. The backup flow passed at 411 dp dark and 320 dp light with larger text on API 36 Fold7 emulators. The decoder also accepted the one-Session example above.

The earlier Android QA release used `6f3cdca`, with the same app source and dependencies as `ef9e09a` after stacking the branches. All 11 cases passed at both 411 dp dark and 320 dp light with larger text on a disposable API 36 Fold7. The last two narrow cases used the updated navigation bar check after the original runner missed the prefill switch.

Before weekly targets were retired, a synthetic five-collection import left Sessions unchecked because the backup was empty for that collection. After restart the existing set showed in range on the weekly map. The restored settings used Russian, System appearance and disabled prefill. The profile had one template and three targets. A second emulator shared all five collections through a local Android receiver. The system picker imported that file into a newly created profile with a different name and UUID. All five persisted payloads matched the source after restart. Local checks, 284 Bun tests, Markdown links and whitespace checks passed. iOS was not run.

[Workflow](../README.md#profile-storage-and-impex)
