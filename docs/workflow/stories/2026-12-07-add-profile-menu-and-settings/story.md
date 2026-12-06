# Add a profile menu and Settings screen

Status: Story

## User Value

Users can open app settings before or after selecting a profile. The workout header has room for the screen title and one compact profile control.

## Context

The workout header shows a language selector, username, and sign-out icon. The profile picker has its own language selector and currently renders outside the root stack. [Workout header](../../../../src/components/header-menu.tsx) · [Profile picker](../../../../src/features/profiles/user-selector.tsx) · [Root layout](../../../../src/app/_layout.tsx)

## Scope

- Combine the initials avatar and username in one header control. Its dropdown contains Settings and Sign out. Cap the visible username at 15 characters, using the first 14 plus `…` when it is longer.
- Add a Settings cog to the profile picker with the accessible label Settings. Both entry points open the same Settings route outside the workout tabs.
- Move language selection into Settings. Reuse the app-wide preference and current languages. The avatar uses initials from the full username.

## Acceptance Direction

- A multiword username uses the initials of its first two words. A single word uses its first two characters when available, and a one-character name uses that character. Initials display in uppercase, and the accessibility label uses the full username.
- Settings opens from a workout screen or the profile picker. Back returns to the screen that opened it. Selecting a profile opens the workout tabs, and Sign out returns to the profile picker.
- The chosen language applies throughout the app and persists across restart and profile changes.

## Story Documents

- [Implementation plan](plan/implementation.md)
