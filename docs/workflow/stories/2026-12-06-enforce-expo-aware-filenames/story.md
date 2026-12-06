# Enforce Expo-aware source filenames

Status: Story

## User Value

Contributors get immediate feedback on a misnamed source file and can use Expo Router’s filename conventions for routes and layouts.

## Context

DYELry documents kebab-case for regular source files and Expo Router naming for files under `src/app/`. The normal lint command does not yet enforce filenames. [Contributor conventions](../../../../AGENTS.md) · [ESLint configuration](../../../../eslint.config.js)

## Scope

- Enforce kebab-case for ordinary JavaScript and TypeScript filenames under `src/`, including JSX and TSX. Limit route-specific exceptions to `src/app/`.
- Recognize Expo Router’s layout, dynamic and catch-all route, and reserved filenames. Preserve route URLs, parameter names, and existing route files.

## Acceptance Direction

- `bun run lint` reports nonconforming filenames as errors, including ordinary route names such as `SessionEditor.tsx`.
- Kebab-case files and valid Expo Router filenames such as `_layout.tsx`, `[sessionID].tsx`, `[...slug].tsx`, and `+not-found.tsx` pass in the appropriate locations. A prefix alone never qualifies a filename for an exception.

## Story Documents

- [Implementation plan](plan/implementation.md)
