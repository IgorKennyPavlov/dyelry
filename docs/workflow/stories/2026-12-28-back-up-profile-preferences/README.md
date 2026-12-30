# Redesign ImpEx and back up profile preferences

When I change phones, I want to take one file with me. If I only need my weekly targets, I want to restore them without touching my workouts.

Implement after [isolating profile storage by UUID](../../specs/2026-12-30-isolate-profile-storage.md). A backup can travel between profiles with different names and IDs. Only the receiving device selects the destination. The [one-time personal restore](../../README.md#one-time-personal-restore) uses this same Import flow.

## Export

Open Export directly from the avatar menu. Show the active profile and five independently selectable collections.

- Sessions, Templates and Exercise Data each show their own count.
- Profile preferences include the active profile's [weekly targets](../../specs/2026-12-27-edit-weekly-muscle-targets.md) for Sets, Volume and Tension.
- App settings include [appearance](../../specs/2026-12-07-add-appearance-preference.md), [language](../../../../src/shared/i18n/i18n.ts) and [new set prefill](../../specs/2026-12-27-prefill-set-details.md). Label these as shared by all profiles on the device.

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

Enable Import selected only with at least one valid selection. [Confirm replacement](../../specs/2026-12-06-confirm-selected-backup.md) for the selected collections together. Each replaces its destination in full. Leave missing, invalid and unchecked collections untouched. Merging individual records is outside this story.

## Manage data

Move cleanup to Settings > Manage data. Show the active profile and one row with a count and trash button per profile collection. Name the profile and collection in each confirmation. Dismissing the prompt or switching profiles before confirmation cancels the clear. Clearing profile data leaves shared app settings intact.

These entry points replace the [shared Import & export screen](../../specs/2026-12-06-share-impex-backup-controls.md). [Raw recovery export](../2026-12-30-recover-unreadable-workout-files/README.md) is a separate follow-up for unreadable local files.

## Acceptance

- A user can export a file, create a differently named profile on another installation and restore it there. Preserve exact targets, ranges and absent targets for Sets, Volume and Tension across all muscle groups.
- The confirmation makes clear that replacing preferences removes existing targets absent from the backup, including when the targets object is empty.
- Restore only to the local profile ID captured before opening the picker. A profile switch must never redirect a pending import. Deleting and recreating the destination invalidates that attempt. Keep the source file intact.
- If Sessions fail validation in an otherwise readable backup, Exercise Data and weekly targets can still be restored. No records from the broken Sessions collection are imported. Never report unreadable data as empty.
- All selected collections succeed together, including App settings. Cancellation, a rejected file or a failed write preserves the original data. After an interruption, reopening must never show a mix of old and new collections.
- Progress reflects restored targets immediately for the active profile and after restart. Restoring only workout collections leaves preferences unchanged.
- Restoring App settings alone changes appearance, language and prefill across profiles without changing any workouts or targets. These settings survive a restart and remain unchanged when omitted or unchecked.

[Implementation plan](plan/implementation.md) | [Workflow](../../README.md#profile-storage-and-impex)
