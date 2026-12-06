# Unify local checks

Status: Story

## User Value

Contributors have one command to verify a change and can choose separately when to apply fixes.

## Context

DYELry has `lint`, `fix`, and `type-check` scripts in [package.json](../../../../package.json). The proposed check script would run separately from commands that format or fix files.

## Goal

Make `bun run check` the standard read-only validation command.

## Scope

- Compose the existing type and lint scripts with a Prettier check for the source files enrolled in the formatter story.
- Keep `bun run fix` available for ESLint fixes and provide a separate Prettier write command.

## Constraints and Acceptance Direction

- `bun run check` verifies types, lint, and formatting in read-only mode.
- A failure in any of the three checks returns a nonzero status.
- The existing lint, fix, and type-check script names still work.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
