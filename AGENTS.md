# DYELry project context

Keep project contexts separate. Describe DYELry’s decisions and conventions on their own terms. Keep unrelated project names, links, and history out of DYELry documentation, code comments, chats, branch names, and commits.

## Native app conventions

- Colocate related components by feature under `src/components/`. Keep NativeWind classes with the component that uses them. Put styles that multiple components share in `src/global/styles/`.
- Use TanStack Form for editable drafts. Validate with Zod at Save before writing to the store. Keep navigation state, modal visibility, and browse-only inputs with their existing owners.
- Use kebab-case for regular source filenames. Follow Expo Router’s naming under `src/app/`, including `_layout.tsx`, route groups such as `(tabs)`, and dynamic segments such as `[sessionID]`.

Follow the [development workflow](docs/workflow/README.md). Run `bun run check` for types, lint, and formatting. See the [local check commands](README.md#development-workflow).
