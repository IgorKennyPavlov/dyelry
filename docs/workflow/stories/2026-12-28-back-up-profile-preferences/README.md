# Back up profile preferences in ImpEx

When I reinstall DYELry or change phones, I want to restore my weekly targets without re-entering every range or overwriting my workouts.

## Scope

Add Profile preferences to [Import & export](../../specs/2026-12-06-share-impex-backup-controls.md). The first version covers all [weekly targets](../../specs/2026-12-27-edit-weekly-muscle-targets.md) for the selected profile. Keep Sessions, Templates and Exercise Data independently restorable with their existing formats.

Export only the active profile's preferences. Exclude the profile list, sign-in state, other profiles, workouts and app-wide settings such as [language](../../../../src/shared/i18n/i18n.ts), [appearance](../../specs/2026-12-07-add-appearance-preference.md) and [prefill](../../specs/2026-12-27-prefill-set-details.md).

## Acceptance

- A user can export a file, create a differently named profile on another installation and restore it there. Preserve exact targets, ranges and absent targets for Sets, Volume and Tension across all muscle groups.
- Validate before [confirming replacement](../../specs/2026-12-06-confirm-selected-backup.md). Show the selected filename, destination profile and collection. Make clear that replacement removes existing targets absent from the backup, including when the backup is empty.
- Restore only the captured destination. A profile switch must never redirect a pending import. Deleting and recreating the destination invalidates that attempt. Keep the source file intact.
- Preserve saved preferences and workout data on cancellation, malformed input, a wrong collection, an unsupported version or a failed write. Report errors without treating unreadable preferences as an empty backup.
- Progress reflects restored targets immediately for the active profile and after restart. Restoring any workout collection leaves preferences unchanged.

[Implementation plan](plan/implementation.md) | [Workflow](../../README.md#active-stories)
