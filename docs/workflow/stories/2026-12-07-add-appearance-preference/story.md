# Add Light, Dark, and System appearance settings

Status: Story

## User Value

Users can choose a light or dark appearance, or let DYELry follow their device. The app remembers their choice across restarts and profile changes.

## Context

DYELry currently forces a light appearance. NativeWind supports three appearance preferences, and the Settings route and shared palette provide the entry point and colors for this change. [Settings spec](../../specs/2026-12-07-add-profile-menu-and-settings.md) · [Shared palette spec](../../specs/2026-12-07-centralize-ui-colors.md) · [Expo app configuration](../../../../app.json) · [NativeWind color scheme API](https://www.nativewind.dev/docs/api/use-color-scheme)

## Scope

- After the Settings screen and shared palette are available, add an Appearance setting with Light, Dark, and System. Default to System and persist the app-wide selection in AsyncStorage.
- Add a dark palette and apply the resolved theme across app screens, navigation, and system bar icons. Make the selection available from both Settings entry points.

## Acceptance Direction

- Changing the selection updates the UI immediately. System responds to device appearance changes, and Light and Dark keep the selected appearance. The setting shows the saved preference after restart.
- Settings, the profile picker, headers, tabs, forms, dropdowns, and the timer stay readable across both themes on Android.

## Story Documents

- [Implementation plan](plan/implementation.md)
