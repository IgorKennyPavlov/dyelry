# Derive tab-bar visibility from the active route

Status: Story

## User Value

The activity timer has room for its Start and Stop controls. The bottom tabs return as soon as the user leaves the timer.

## Context

The session timer is the only route that hides the bottom tabs. It sets a global Zustand flag on focus and resets it on blur. The tabs layout can derive that visibility directly from Expo Router’s active route segments. [Visibility store](../../../../src/store/tab-bar-store/tab-bar-store.ts) · [Focus hook](../../../../src/store/tab-bar-store/use-hide-tab-bar.ts) · [Tabs layout](../../../../src/app/%28tabs%29/_layout.tsx)

## Scope

- Use `useSegments()` in the tabs layout and hide the bar for the exact session timer route. Remove the dedicated visibility store and focus hook.
- Preserve the timer route, its parameters and headers, its bottom safe area, and the tab bar’s keyboard behavior.

## Acceptance Direction

- The bottom tabs hide when opening the timer from either a new or an existing set. They return on Back and when Stop opens the set editor.
- Both set editors and other tabs show the bar with the keyboard closed. On Android, the timer’s Start and Stop controls sit above the system navigation buttons.

## Story Documents

- [Implementation plan](plan/implementation.md)
