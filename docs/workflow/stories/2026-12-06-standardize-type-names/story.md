# Standardize interface and type names

Status: Story

## User Value

Type names follow a documented project convention, giving contributors a consistent name to choose for new declarations.

## Context

A dry run of the `I` interface and `T` type-alias prefixes flagged 29 DYELry declarations.

## Goal

Require `I` prefixes on interfaces and `T` prefixes on type aliases in DYELry source.

## Scope

- Rename affected declarations and their references, enforce the prefixes in ESLint, and document the convention in the contributor guidance.
- Allow an exception only when an external library requires a specific declaration name. Add a comment at the declaration explaining the requirement.

## Constraints and Acceptance Direction

- ESLint reports interfaces and type aliases that lack the required prefix. Each exception identifies the external library and explains why the name is required.
- The rename is limited to type declarations and references. `bun run check` passes.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
