# Centralize theme-sensitive UI colors

## Implementation

- Inventory colors in NativeWind classes, shared styles, and `style`, `color`, and `tintColor` props. Map each use to a shared role and use the current values as the light palette. Connect the palette to NativeWind utilities and to navigation and native component props. [Global stylesheet](../../../../../src/global/global.css) · [Tailwind configuration](../../../../../tailwind.config.ts)
- Migrate shared navigation and controls first, then the feature screens and their state colors. Cover background and text pairs, focus and selection, disabled controls, icons, dropdowns, and timer actions. Keep repeated visual roles on the same token.

## Verification

- Run `bun run check` and `bun test`. Audit the touched UI for remaining theme-sensitive literals.
- Compare the light UI on Android across the profile picker, workout tabs and nested headers, an editor and its autocomplete dropdown, and the timer. Use the [NativeWind verification baseline](../../../specs/2026-12-06-refresh-nativewind-tailwind.md).
