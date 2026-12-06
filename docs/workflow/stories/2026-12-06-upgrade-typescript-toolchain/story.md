# Update the TypeScript toolchain

Status: Story

## User Value

Keep the compiler on a supported version and retain working Expo route types and lint integration.

## Context

DYELry pins TypeScript `5.9.3`. TypeScript 6 is the transition release, and TypeScript 7 adds a native compiler with tooling and configuration changes.

## Scope

- Evaluate TypeScript 6 and then 7 against the supported Expo config and TypeScript ESLint parser. Adopt the highest eligible version that passes those checks.

## Constraints and Acceptance Direction

- Strict and unused checks, generated route types, editor diagnostics, and ESLint’s TypeScript parser all work. Any held compiler version is documented with its compatibility blocker.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
