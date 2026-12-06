# Adopt DYELry source formatting

Status: Story

## User Value

Contributors get consistent formatting from their editors and the command line.

## Context

The earlier dry run found formatting changes in all 92 tracked TypeScript source files. DYELry already has Prettier, and its Universe ESLint preset reports Prettier findings.

## Goal

Make the agreed formatting the baseline for the commits that follow.

## Scope

- Set `singleQuote: true`, `semi: false`, `trailingComma: 'all'`, and `printWidth: 150` in a project-level Prettier config.
- Format `src/**/*.ts` and `src/**/*.tsx` with the existing Prettier dependency.

## Constraints and Acceptance Direction

- The dedicated commit contains the configuration and formatter output. Rule changes, import cleanup, and refactors each have their own commit.
- Prettier, TypeScript and the existing native lint command pass on the resulting source.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
