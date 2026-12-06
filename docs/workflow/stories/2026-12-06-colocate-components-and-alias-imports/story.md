# Colocate components and shorten imports

Status: Story

## User Value

Developers can find components near the screens that own them and read imports without counting parent directories.

## Context

The current source has 125 imports with two or more parent segments across 52 files. Three route files climb seven directories to import `Timer` or `SetEditor`. `Timer` belongs to one session route. `SetEditor` serves both the session and template flows. `NestedStackHeader` and form controls have consumers across features. [Route tree](../../../../src/app) · [Workout components](../../../../src/components/session)

## Goal

Place components with the smallest group that owns their behavior and use a predictable alias for imports that cross ownership boundaries or would chain parent segments.

## Scope

- Keep Expo Router’s route and layout modules in `src/app`. Group private companion components under their owner outside the route tree. Keep one component per module.
- Place components shared within a feature at the nearest common owner. Reserve shared UI folders for components with callers in different features.
- Define a source alias and replace chained imports within the agreed scope. Import each symbol from its defining file and preserve lightweight relative imports for nearby files within the same owner.
- Document the placement and import conventions in [AGENTS.md](../../../../AGENTS.md).

## Constraints and Acceptance Direction

- The timer remains private to the session timer screen. The set editor retains both route consumers through a common workout feature module. Shared headers and form fields remain easy to find.
- Route paths, parameter names, layouts, typed routes, and screen behavior remain stable. The adopted import rule passes in TypeScript, ESLint, and Expo’s Metro bundler.
- The three seven-level imports are removed. Any lint enforcement matches the resolved scope.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
