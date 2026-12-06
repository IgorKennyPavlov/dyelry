# Update TanStack Form

Status: Story

## User Value

Keep dynamic form fields and edit drafts reliable when fields are added, removed, or reset.

## Context

TanStack Form releases through `1.33.5` fix stale field bindings and preserve sibling fields during deletion. They also change how field defaults take precedence during resets.

## Scope

- Update `@tanstack/react-form` with its matching form-core release and validate the existing TanStack Store peer graph.

## Constraints and Acceptance Direction

- Session, exercise, set, user, and exercise-data editors initialize, validate, and save the same intended values. Removing a dynamic field preserves its siblings.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
