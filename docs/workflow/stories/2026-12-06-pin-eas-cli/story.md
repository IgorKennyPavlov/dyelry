# Pin the Android build CLI

Status: Story

## User Value

Developers and build jobs use the same reviewed EAS CLI version.

## Context

The Android build scripts and README use `npx eas-cli@latest`. That resolves the tool outside DYELry’s Bun lockfile and release-age rule.

## Scope

- Add an exact, eligible EAS CLI version as a development dependency and use the installed binary in both Android build scripts.
- Update the README commands and reconcile the required CLI range in the EAS configuration.

## Constraints and Acceptance Direction

- Both build profiles invoke the pinned CLI. The Bun lockfile contains its dependency graph, and the documentation shows the local command.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
