# Prefer imports from defining modules

Status: Story

## User Value

Developers can trace dependencies to their defining files and see what a module loads.

## Context

The earlier inventory found 16 barrel files across components, stores, and shared code. The i18n setup also exports an imported binding, while the app loads that module for initialization.

## Goal

Require imports from the modules that define each symbol and ban re-exports in DYELry source.

## Scope

- Update consumers to import directly from defining modules. Remove pass-through files after their last consumer is updated.
- Enforce the ban on value and type re-exports with ESLint. Document the rule in the contributor guidance.

## Constraints and Acceptance Direction

- Direct imports resolve on Metro and TypeScript. Existing i18n registration and store initialization still run.
- Removed barrels have no remaining references. ESLint rejects re-exports, including imported bindings exported through a separate statement.
- Expo Router entry points keep their original paths.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
