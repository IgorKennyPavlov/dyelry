# Refresh Prettier and its formatting baseline

Status: Story

## User Value

Keep formatting reliable with an intentional, reviewable baseline.

## Context

Prettier 3.9 and 3.10 improve parser and no-semicolon formatting behavior. A tool update can change output under DYELry’s existing settings.

## Scope

- Update Prettier within major 3, preserve the existing options and file glob, and apply any formatter-generated changes together.

## Constraints and Acceptance Direction

- Source changes match formatter output, the Prettier and ESLint formatting checks agree, and the baseline is clean.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
