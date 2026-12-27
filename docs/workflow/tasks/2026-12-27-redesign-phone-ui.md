# Redesign the shared phone controls

After a hard set I need to read the numbers at a glance and hit the intended control with an unsteady hand. The Fold7 cover and ordinary phones should work at one level of the workout at a time.

## Direction

- Use graphite and warm white surfaces, strong text, tabular numbers and vivid orange for the main action. Retain Light, Dark and System, the five existing effort colors and a distinct destructive treatment.
- Give tappable rows rounded corners, an outer inset and internal padding. A highlight follows the same shape. Use the available width for names, values and controls. Omit illustrations, repeated headings and decorative whitespace.
- Apply this first to shared controls, the profile picker and Settings. Keep feature-specific layout and navigation changes in their own stories.

## Acceptance criteria

- A long name, an error and a selected control remain readable in either theme. Full touch areas are separate. A pressed state, label or check identifies selection without relying on color.
- The date text clears its border and the field clears the action below. Adjacent rows of action buttons still meet without gaps or overlap. The keyboard and system bars leave actions reachable.

## Implementation

1. Inspect [theme roles](../../../src/global/styles/light-colors.ts), [dark colors](../../../src/global/styles/dark-colors.ts), [palette variables](../../../src/global/styles/palette-variables.ts) and [Tailwind](../../../tailwind.config.ts). Extend semantic roles only where needed. Keep the same values available to native navigators, alerts where supported and utility classes.
2. Start with the preview's approximate 16 dp screen inset, 12 dp row padding, 14 dp corners, 8 dp list gaps and 60-65 dp main actions. Treat these as fitting targets. Favor legible values, full text scaling and separate touch targets of at least 48 dp over a fixed row height.
3. Apply the treatment in [ActionButton](../../../src/components/action-button.tsx), [form controls](../../../src/components/forms), [list styles](../../../src/global/styles/list-item-common-styles.ts) and [nested headers](../../../src/components/nested-stack-header.tsx). Keep component-local NativeWind classes near use. Retain native props for measured dimensions, insets, animation and native APIs.
4. Use [profile selection](../../../src/features/profiles/user-selector.tsx) and [Settings](../../../src/app/settings.tsx) as first consumers. Preserve profile creation, selection, deletion protection, language and [appearance persistence](../specs/2026-12-07-add-appearance-preference.md).

## Verification

- Compare a narrow phone and Fold7 cover with a long Cyrillic name, large font, keyboard raised and both navigation modes. Check inputs, disabled controls, selectors and stacked actions on existing editors as well as the first consumers.
- Switch Light, Dark and System with a draft open. Verify system bars and native controls follow the theme. Restart and verify persisted preferences, signed-out Settings and return to the picker.

Apply the [shared checks](../README.md#redesign-checks) to this story.

## Review

Shared controls use growing rows and fields, 62 dp minimum actions and separate profile selection and deletion targets. List footers use the available space so the date and wrapped actions can grow. Backup actions scroll as a group.

Local checks passed with `bun run check`, `bun test` (192 tests), `git diff --check` and relative link verification for the changed workflow documents.

## Status

Android verification and captures pending.
