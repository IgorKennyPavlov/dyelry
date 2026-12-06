# Add a profile menu and Settings screen

## Implementation

- Compose the username and an initials avatar as one accessible header button. Trim and split the full username on whitespace, then select the first character of the first two words or up to two characters of a single word. Handle user-visible characters when deriving initials and truncating the display name. Close the dropdown when an action is chosen, when the user taps outside, or when Android Back dismisses it. [Current header controls](../../../../../src/components/header-menu.tsx)
- Add the shared `/settings` screen to the root stack. Present the profile picker through that stack so its cog can push Settings. Keep the workout tabs available only with an active profile. Preserve hydration, retry, and the Sessions entry route. Open Settings with a push so Back restores the actual opener. [Root layout](../../../../../src/app/_layout.tsx)
- Move language selection to Settings and show the current selection. Reuse `changeAppLanguage` and the saved preference. Localize both menu items, the cog label, and the Settings screen. [Language preference](../../../../../src/global/i18n/i18n.ts)

## Verification

- Run `bun run check` and `bun test`. Exercise initials and truncation for one character, one word, multiple words, repeated whitespace, long names, and Cyrillic characters.
- On Android, verify the dropdown and screen title fit the cover display. Open Settings from a nested workout screen and from the profile picker, then use Back in each case. Change the language, restart, switch profiles, and confirm Sign out still returns to the picker.
