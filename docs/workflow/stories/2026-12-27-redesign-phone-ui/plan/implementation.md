# Redesign the shared phone controls

## Implementation

1. Inspect [theme roles](../../../../../src/global/styles/light-colors.ts), [dark colors](../../../../../src/global/styles/dark-colors.ts), [palette variables](../../../../../src/global/styles/palette-variables.ts) and [Tailwind](../../../../../tailwind.config.ts). Extend semantic roles only where needed. Keep the same values available to native navigators, alerts where supported and utility classes.
2. Start with the preview's approximate 16 dp screen inset, 12 dp row padding, 14 dp corners, 8 dp list gaps and 60-65 dp main actions. Treat these as fitting targets. Favor legible values, full text scaling and separate touch targets of at least 48 dp over a fixed row height.
3. Apply the treatment in [ActionButton](../../../../../src/components/action-button.tsx), [form controls](../../../../../src/components/forms), [list styles](../../../../../src/global/styles/list-item-common-styles.ts) and [nested headers](../../../../../src/components/nested-stack-header.tsx). Keep component-local NativeWind classes near use. Retain native props for measured dimensions, insets, animation and native APIs.
4. Use [profile selection](../../../../../src/features/profiles/user-selector.tsx) and [Settings](../../../../../src/app/settings.tsx) as first consumers. Preserve profile creation, selection, deletion protection, language and [appearance persistence](../../../specs/2026-12-07-add-appearance-preference.md).

## Verification

- Compare a narrow phone and Fold7 cover with a long Cyrillic name, large font, keyboard raised and both navigation modes. Check inputs, disabled controls, selectors and stacked actions on existing editors as well as the first consumers.
- Switch Light, Dark and System with a draft open. Verify system bars and native controls follow the theme. Restart and verify persisted preferences, signed-out Settings and return to the picker.

Apply the [shared checks](../../../README.md#redesign-checks) to this story.

[Story](../README.md)
