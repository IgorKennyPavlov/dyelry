# Centralize theme-sensitive UI colors

## Light palette

`lightColors` is the source for authored theme-sensitive UI colors. Tailwind extends its colors with these roles so NativeWind utilities and JavaScript styles and props resolve the same values. The palette module stays outside Tailwind’s class scan so role keys do not generate utilities on their own. [Light palette](../../../src/global/styles/light-colors.ts) · [Tailwind configuration](../../../tailwind.config.ts)

The profile picker and tab headers share their surface and foreground roles. The palette also defines tab icon states, form outlines and dropdowns, required and checked states, list and statistics outlines, action colors, workout effort, set outlines, and timer states. [Profile picker](../../../src/features/profiles/user-selector.tsx) · [Tabs layout](../../../src/app/%28tabs%29/_layout.tsx) · [Shared form styles](../../../src/global/styles/form-common-styles.ts) · [Shared list styles](../../../src/global/styles/list-item-common-styles.ts) · [Workout effort mapping](../../../src/global/constants.ts)

React Navigation and native controls supply the existing defaults for the navigation background and nested header, tab labels, default text and buttons, unchecked and disabled states, and native pickers. Flag artwork keeps its colors in the flag components. DYELry uses its configured light appearance. Appearance preferences and dark mode are tracked in the workflow index. [Nested header](../../../src/components/nested-stack-header.tsx) · [Flag artwork](../../../src/features/settings/flags/) · [Expo configuration](../../../app.json) · [Settings and appearance](../README.md#settings-and-appearance)

## Verification

- `bun run check` and all 100 Bun tests passed. The direct JavaScript and Tailwind loading paths, production Android Metro export, and signed standalone SDK 58 build passed. The harness bundled the worktree’s exact source and Tailwind configuration.
- Independent review verified all 25 palette values with React Native color normalization. It compared all 117 Tailwind CSS rule records after normalizing the 10 renamed utilities. NativeWind compiled 75 Android rules in each build with matching declarations and stylesheet metadata. [NativeWind verification procedure](2026-12-06-refresh-nativewind-tailwind.md)
- Native verification used the unfolded Android Fold7 emulator in light mode at 1968 × 2184. The signed baseline `DYELry-flat-workout-stacks.apk` and candidate `DYELry-shared-light-palette.apk` ran under `com.ipdev.dyelry.workflowreview` with the same synthetic profiles and workouts. The baseline had no favorites control to exercise.
- The 29 screenshot pairs covered the profile picker and open language menu, workout tabs and nested headers, autocomplete, native pickers, warnings, enabled and disabled actions, checked and unchecked controls, all five effort colors, set outlines, statistics, ImpEx, and timer actions and rest. An independent RGBA comparison matched all 124,023,226 sampled pixels after excluding Android status indicators and one elapsed-duration rectangle. Nine sampled UI hierarchies matched.
- Both builds opened the Android Downloads picker, read the same synthetic backup, and displayed the replacement confirmation. The verification canceled both confirmations.
