# Enforce named object types

Status: Story

## User Value

Contributors can read component and function signatures by name and find each object shape in its declaration.

## Context

DYELry already uses `I` for interfaces and `T` for type aliases. An ESLint dry run with the proposed selector found 15 inline object types across 14 app files, including component props, route parameters, and storage state. [Contributor conventions](../../../../AGENTS.md) · [Example storage state](../../../../src/store/persistent-store/create-workout-store.ts) · [Example route parameters](../../../../src/features/workouts/sets/set-editor.tsx)

## Scope

- Enforce named object types with ESLint in authored TypeScript and TSX. Cover inline annotations, generic arguments, and anonymous object types nested inside named declarations.
- Move existing inline object types into named interfaces or type aliases. Preserve their fields, optionality, and behavior.

## Acceptance Direction

- The standard lint command rejects inline object types, including single-field props. Interfaces and object types declared directly on the right-hand side of a named type alias pass.
- The migration applies DYELry’s `I` and `T` naming rules. Component, route, and storage behavior stays the same.

## Story Documents

- [Implementation plan](plan/implementation.md)
