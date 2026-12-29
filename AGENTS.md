# DYELry project context

Keep project contexts separate. Describe DYELry’s decisions and conventions on their own terms. Keep unrelated project names, links, and history out of DYELry documentation, code comments, chats, branch names, and commits.

## Native app conventions

- Keep Expo Router routes and layouts in `src/app/`. Place feature-owned components and their private companions under the closest owner in `src/features/<feature>/`. Keep reusable UI shared across features in `src/components/` and use one component per module.
- Keep NativeWind classes with the component that uses them. Put styles that multiple components share in `src/global/styles/`.
- Use TanStack Form for editable drafts. Validate with Zod at Save before writing to the store. Keep navigation state, modal visibility, and browse-only inputs with their existing owners.
- Use kebab-case for regular source filenames. Follow Expo Router’s naming under `src/app/`, including `_layout.tsx`, route groups such as `(tabs)`, and dynamic segments such as `[sessionID]`.
- Name project interfaces with `I` followed by PascalCase, such as `ISessionProps`, and type aliases with `T` followed by PascalCase, such as `TInterval`. If a specific declaration name is required, name the library and explain its requirement at that declaration. Scope any necessary ESLint suppression to the declaration.
- In authored TypeScript under `src/`, declare object shapes in named interfaces or directly on the right-hand side of named type aliases. Give nested object shapes their own names.
- Import values and types from their defining modules. Use `@/` across owners and for paths that would start with `../../`. Keep short relative imports within an owner. Keep initialization imports explicit and export only locally defined values and types.
- Use functional iteration in authored JavaScript and TypeScript under `src/`. ESLint rejects `for`, `for...in`, `for...of`, and `for await...of`.

Follow the [development workflow](docs/workflow/README.md). Run `bun run check` for types, lint, and formatting. See the [local check commands](README.md#development-workflow).

## Branch names

Use `type/task-id`. For workflow items, use the dated story directory or document stem as the task ID, such as `chore/2026-12-06-unify-local-checks`. Use `feat` for product features, `fix` for fixes, `chore` for maintenance, and `docs` for documentation-only work.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) for every authored commit. Write the subject as `type(scope): description` or `type: description` when the change spans several areas.

- Choose the type for the individual change, even on a feature branch. Use `feat` for new behavior, `fix` for corrections, `docs` for documentation, `refactor` for restructuring, `test` for tests and `chore` for maintenance.
- Use a short lowercase scope for the affected area, such as `progress`, `workouts` or `library`.
- Start the description with a lowercase imperative verb and omit the final period. For example, `fix(library): separate search, filters and results` or `docs: document the development workflow`.
