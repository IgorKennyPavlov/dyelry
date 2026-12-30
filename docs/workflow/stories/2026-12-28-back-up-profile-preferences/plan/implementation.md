# Implementation plan

## Format and validation

1. Use one versioned JSON structure with an export date and optional collections for every new export. Detect existing single-collection backups on import and reuse the [workout decoder](../../../../../src/store/workout-json.ts) to read them.
2. Validate the outer structure and version first. Decode each present collection independently so a failure disables only that collection. Keep missing, invalid and valid empty collections distinct throughout preview and confirmation.
3. Read Profile preferences from the [profile's own file](../../../specs/2026-12-30-isolate-profile-storage.md). Require an explicit targets object, allowing an empty one. Reuse [target validation](../../../../../src/store/weekly-targets.ts) for stable muscle IDs, integral ranges and tension in seconds. Keep the shared index and local IDs private. Validate App settings separately using supported [appearance choices](../../../../../src/shared/appearance/appearance-preference.ts), [languages](../../../../../src/shared/i18n/i18n.ts) and a boolean [prefill preference](../../../../../src/app/settings/prefill-preference.ts).

## Restore selected files together

1. Capture the destination UUID before opening the picker. Resolve paths locally using the [new layout](../../../specs/2026-12-30-isolate-profile-storage.md#file-layout). Never take a destination ID or path from a backup. Recheck the destination on confirmation and use the validated preview snapshot.
2. Stage and verify all selected files, including `dyelry/settings.json` when selected. Record enough information to restore prior contents and remove newly created files if a write fails. Preserve the index, other profiles and unchecked collections.
3. Finish or roll back interrupted imports before startup reads settings or profile files. Publish live state only after the entire selection succeeds. Refresh the active profile's reports and apply restored app settings across profiles.

## Screens

1. Build Export with counts, default selections and a single native share action. Reuse collection labels across all three screens.
2. Build the Import preview and confirmation. Preselect valid collections except when empty data would erase saved entries. Explain disabled rows and warn explicitly about selected clears. Show the device-wide effect of App settings.
3. Move confirmed per-profile cleanup to [Settings](../../../../../src/app/settings/settings-screen.tsx) > Manage data. Give Export and Import their own [avatar menu entries](../../../../../src/app/profiles/profile-menu.tsx) and remove the old combined screen and route.

## Verification

- Round-trip all collections, each one alone and mixed selections. Import supported older single-collection exports through the picker. Check broken JSON and unsupported backup versions separately from a single invalid collection. Mix malformed Sessions with valid targets and Exercise Data. Test invalid target bounds and IDs, unsupported settings, missing and empty collections, and no valid selections.
- Check preselection and confirmation with populated and empty destinations. Exercise cancellation, a changed source file, switching profiles, deletion and recreation. Interrupt each write in a combined restore, including settings. Check rollback, restart and retry. Compare unrelated files and preferences before and after. Verify each confirmed clear affects only the chosen profile collection.
- Run the [shared PR checks](../../../README.md#profile-storage-and-impex). Verify both languages, native picker and share flow, confirmation, refreshed weekly map and persistence after relaunch. Check restored settings across two profiles, including System appearance, a language different from the device locale and disabled prefill.

[Story](../README.md)
