# Document DYELry’s code conventions

Status: Story

## User Value

Contributors and coding assistants can find the conventions that apply to DYELry’s native app.

## Context

DYELry already colocates much of its UI and uses NativeWind, TanStack Form and Zod. The repository currently has no tracked `AGENTS.md`.

## Goal

Document the practices contributors need for routine changes.

## Scope

- Describe component colocation and component-local NativeWind styles, with shared styles for genuine reuse.
- Use TanStack Form for editable drafts and Zod validation at Save. Keep navigation state, modal visibility and browse-only inputs with their existing owners.
- Use kebab-case for regular source filenames, with Expo Router owning filenames under `src/app/`.
- Link to the development workflow and the check commands.

## Constraints and Acceptance Direction

- The guidance is brief, matches current DYELry patterns and links to the workflow and verification commands.
- Pending type-name, re-export and data format decisions are recorded in their stories as they are resolved.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
