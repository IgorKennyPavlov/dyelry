# Colocate components and shorten imports

Status: Story

## User Value

Developers can find components near the screens that own them and read imports without counting parent directories.

## Context

The current source has 125 imports with two or more parent segments across 52 files. Three route files climb seven directories to import `Timer` or `SetEditor`. `Timer` belongs to one session route. `SetEditor` serves both the session and template flows. `NestedStackHeader` and form controls have consumers across features. [Route tree](../../../../src/app) · [Workout components](../../../../src/components/session)

## Goal

Place components with the smallest group that owns their behavior and use a predictable alias for imports that cross ownership boundaries or would chain parent segments.

## Scope

- Keep `src/app/` for Expo Router routes and layouts. Put feature-owned components under `src/features/<feature>/` at the closest owner shared by their consumers. Colocate private companion components with their owner and keep one component per module.
- Use `src/components/` for reusable UI shared across features.
- Map `@/*` to `./src/*` and use `@/` to import across ownership boundaries. Keep short relatives for nearby files within the same owner. Import each symbol from its defining module.
- Document the placement and import conventions in [AGENTS.md](../../../../AGENTS.md).

## Constraints and Acceptance Direction

- The timer stays owned by the session timer route. The session and template set routes use the same editor from the workout feature. Shared headers and form fields live in `src/components/`.
- Route paths, parameter names, layouts, typed routes, and screen behavior remain stable. TypeScript and Expo Metro resolve the aliased modules.
- Replace chained parent imports throughout `src/`. ESLint reports an error for module paths beginning with `../../` in authored JavaScript and TypeScript under `src/`.

## Story Documents

- [Implementation plan](plan/implementation.md)
