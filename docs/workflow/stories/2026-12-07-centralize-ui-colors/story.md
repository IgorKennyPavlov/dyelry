# Centralize theme-sensitive UI colors

Status: Story

## User Value

Headers, forms, lists, and actions use consistent colors. A later theme can change the palette across the app from one place.

## Context

Tailwind defines primary and accent colors. Headers, tab icons, form dropdowns, and actions still use colors directly in classes and JSX props. [Tailwind palette](../../../../tailwind.config.ts) · [Tabs layout](../../../../src/app/%28tabs%29/_layout.tsx) · [Shared input](../../../../src/components/forms/input.tsx)

## Scope

- Define shared colors by role, such as background, surface, text, border, accent, and destructive action. Use those colors from both NativeWind classes and JavaScript styles and props.
- Replace theme-sensitive color literals across navigation, shared controls, and feature screens. Retain the current light appearance as the baseline for this extraction.

## Acceptance Direction

- Theme-sensitive UI colors are defined in the shared palette and consumed by role. Navigation chrome, form elements, icons, and action states use the same palette.
- The light theme renders the expected colors and keeps the existing information conveyed by selection, disabled, and workout effort states.

## Story Documents

- [Implementation plan](plan/implementation.md)
