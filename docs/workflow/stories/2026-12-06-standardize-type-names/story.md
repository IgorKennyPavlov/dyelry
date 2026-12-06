# Standardize interface and type names

Status: Story

## User Value

Type names follow a documented project convention, giving contributors a consistent name to choose for new declarations.

## Context

A dry run of the proposed `I` interface and `T` type-alias prefixes flagged 29 DYELry declarations.

## Goal

Decide whether the prefix convention is worth the rename and, if adopted, apply the convention consistently.

## Scope

- Evaluate the prefix rule for interfaces and type aliases in authored source.
- If adopted, rename affected symbols and their references in a mechanical commit and enforce the agreed rule. Update the contributor guidance.

## Constraints and Acceptance Direction

- The prefix decision is recorded and matches the rule and documentation.
- For an adopted rule, `bun run check` passes and the rename changes only type-level names and references.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
