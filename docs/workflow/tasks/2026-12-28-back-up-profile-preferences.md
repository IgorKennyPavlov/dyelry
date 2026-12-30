# Redesign ImpEx and back up profile preferences

When I change phones, I want to take one file with me. If I only need my weekly targets, I want to restore them without touching my workouts.

Implement after [isolating profile storage by UUID](../specs/2026-12-30-isolate-profile-storage.md). A backup can travel between profiles with different names and IDs. Only the receiving device selects the destination. The [one-time personal restore](../README.md#one-time-personal-restore) uses this same Import flow.

## Export

Open Export directly from the avatar menu. Show the active profile and five independently selectable collections.

- Sessions, Templates and Exercise Data each show their own count.
- Profile preferences include the active profile's [weekly targets](../specs/2026-12-27-edit-weekly-muscle-targets.md) for Sets, Volume and Tension.
- App settings include [appearance](../specs/2026-12-07-add-appearance-preference.md), [language](../../../src/shared/i18n/i18n.ts) and [new set prefill](../specs/2026-12-27-prefill-set-details.md). Label these as shared by all profiles on the device.

Select everything by default. Export selected opens the system share sheet with one readable, versioned JSON file, such as `DYELry-Alex-2026-12-30.json`. Use the same format even for a single collection. Omit unchecked collections and preserve selected empty ones explicitly. Exclude local UUIDs, the profile list, sign-in state and other profiles' data.

## Import

Open the system file picker directly from Import in the avatar menu. Accept the new format and existing single-collection exports of Sessions, Templates or Exercise Data. Read only the file the user picks. If the JSON cannot be parsed or the overall backup format or version is unsupported, explain the problem and stop before replacement. Otherwise validate each collection independently.

Show the filename, export date when available, destination profile and current and incoming counts side by side. For App settings, show the current and incoming values and explain that changes affect every profile on this device.

| Collection in the backup | Initial selection | What the user can do |
| --- | --- | --- |
| Valid, including empty when the destination is empty | Checked | Uncheck to keep the current data. |
| Empty with saved entries at the destination | Unchecked | Select explicitly. Warn that confirmation will erase those entries. |
| Invalid | Unchecked and disabled | See the reason and continue with other valid collections. |
| Missing | Unavailable | Keep the current data. |

Enable Import selected only with at least one valid selection. [Confirm replacement](../specs/2026-12-06-confirm-selected-backup.md) for the selected collections together. Each replaces its destination in full. Leave missing, invalid and unchecked collections untouched. Merging individual records is outside this story.

## Manage data

Move cleanup to Settings > Manage data. Show the active profile and one row with a count and trash button per profile collection. Name the profile and collection in each confirmation. Dismissing the prompt or switching profiles before confirmation cancels the clear. Clearing profile data leaves shared app settings intact.

These entry points replace the [shared Import & export screen](../specs/2026-12-06-share-impex-backup-controls.md). [Raw recovery export](../stories/2026-12-30-recover-unreadable-workout-files/README.md) is a separate follow-up for unreadable local files.

## Acceptance

- A user can export a file, create a differently named profile on another installation and restore it there. Preserve exact targets, ranges and absent targets for Sets, Volume and Tension across all muscle groups.
- The confirmation makes clear that replacing preferences removes existing targets absent from the backup, including when the targets object is empty.
- Restore only to the local profile ID captured before opening the picker. A profile switch must never redirect a pending import. Deleting and recreating the destination invalidates that attempt. Keep the source file intact.
- If Sessions fail validation in an otherwise readable backup, Exercise Data and weekly targets can still be restored. No records from the broken Sessions collection are imported. Never report unreadable data as empty.
- All selected collections succeed together, including App settings. Cancellation, a rejected file or a failed write preserves the original data. After an interruption, reopening must never show a mix of old and new collections.
- Progress reflects restored targets immediately for the active profile and after restart. Restoring only workout collections leaves preferences unchanged.
- Restoring App settings alone changes appearance, language and prefill across profiles without changing any workouts or targets. These settings survive a restart and remain unchanged when omitted or unchecked.

## Implementation plan

## Format and validation

1. Use one versioned JSON structure with an export date and optional collections for every new export. Detect existing single-collection backups on import and reuse the [workout decoder](../../../src/store/workout-json.ts) to read them.
2. Validate the outer structure and version first. Decode each present collection independently so a failure disables only that collection. Keep missing, invalid and valid empty collections distinct throughout preview and confirmation.
3. Read Profile preferences from the [profile's own file](../specs/2026-12-30-isolate-profile-storage.md). Require an explicit targets object, allowing an empty one. Reuse [target validation](../../../src/store/weekly-targets.ts) for stable muscle IDs, integral ranges and tension in seconds. Keep the shared index and local IDs private. Validate App settings separately using supported [appearance choices](../../../src/shared/appearance/appearance-preference.ts), [languages](../../../src/shared/i18n/i18n.ts) and a boolean [prefill preference](../../../src/app/settings/prefill-preference.ts).

## Restore selected files together

1. Capture the destination UUID before opening the picker. Resolve paths locally using the [new layout](../specs/2026-12-30-isolate-profile-storage.md#file-layout). Never take a destination ID or path from a backup. Recheck the destination on confirmation and use the validated preview snapshot.
2. Stage and verify all selected files, including `dyelry/settings.json` when selected. Record enough information to restore prior contents and remove newly created files if a write fails. Preserve the index, other profiles and unchecked collections.
3. Finish or roll back interrupted imports before startup reads settings or profile files. Publish live state only after the entire selection succeeds. Refresh the active profile's reports and apply restored app settings across profiles.

## Screens

1. Build Export with counts, default selections and a single native share action. Reuse collection labels across all three screens.
2. Build the Import preview and confirmation. Preselect valid collections except when empty data would erase saved entries. Explain disabled rows and warn explicitly about selected clears. Show the device-wide effect of App settings.
3. Move confirmed per-profile cleanup to [Settings](../../../src/app/settings/settings-screen.tsx) > Manage data. Give Export and Import their own [avatar menu entries](../../../src/app/profiles/profile-menu.tsx) and remove the old combined screen and route.

## Verification

- Round-trip all collections, each one alone and mixed selections. Import supported older single-collection exports through the picker. Check broken JSON and unsupported backup versions separately from a single invalid collection. Mix malformed Sessions with valid targets and Exercise Data. Test invalid target bounds and IDs, unsupported settings, missing and empty collections, and no valid selections.
- Check preselection and confirmation with populated and empty destinations. Exercise cancellation, a changed source file, switching profiles, deletion and recreation. Interrupt each write in a combined restore, including settings. Check rollback, restart and retry. Compare unrelated files and preferences before and after. Verify each confirmed clear affects only the chosen profile collection.
- Run the [shared PR checks](../README.md#profile-storage-and-impex). Verify both languages, native picker and share flow, confirmation, refreshed weekly map and persistence after relaunch. Check restored settings across two profiles, including System appearance, a language different from the device locale and disabled prefill.

[Workflow](../README.md#profile-storage-and-impex)
