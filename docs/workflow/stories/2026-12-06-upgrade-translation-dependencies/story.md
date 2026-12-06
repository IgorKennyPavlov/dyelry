# Upgrade the translation libraries together

Status: Story

## User Value

Use a patched translation engine and preserve language preference, fallbacks, and interpolation.

## Context

i18next’s resource-merge fix starts at `26.3.4`. The eligible modern pair from the audit was i18next `27.2.4` with react-i18next `18.0.3`, and both declare Node 22 or newer.

## Scope

- Upgrade the core engine and adapter as a compatible set, or apply the supported security patch on the current build baseline if needed.
- Validate the existing English and Russian bundles and persisted language selection.

## Constraints and Acceptance Direction

- The i18next advisory clears. A cold boot restores the saved language, switching and restarting works, and interpolation and fallback render correctly.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
