# DYELry Development Workflow

Keep each work item in one stage. Markdown holds its current scope, decisions and verification.

| Stage | Location | What belongs there |
| --- | --- | --- |
| Idea | `ideas/` | Raw findings and possible directions |
| Story | `stories/YYYY-MM-DD-short-title/` | User value, scope, acceptance direction, a `plan/`, and `questions.md` when decisions are open |
| Task | `tasks/YYYY-MM-DD-short-title.md` | Resolved scope, implementation, acceptance criteria and validation |
| Spec | `specs/YYYY-MM-DD-short-title.md` | Current behavior, contracts, source references and verification |

Check for an existing item before adding one. Resolve or explicitly discard material questions before starting a task. Include `questions.md` only while a story has unresolved questions. Remove the file and its links once the last question is resolved. Keep the dated title and remove the previous stage’s document in the same change that adds the next one. Write the final spec as the current contract. For stories that require native verification, use Android as the required platform and record iOS checks when available. If part of a story is taken out of scope, return that part to `ideas/` if it is still worth exploring.

Use Bun for dependency management and project commands where supported. For tooling that requires Node, choose the newest Node LTS release supported by the framework and build environment.

## Code-style migration

All nine migration work items are recorded as specs. The table records their original implementation order and commit scope.

| Order | Work item | Commit scope |
| --- | --- | --- |
| 1 | [Adopt DYELry source formatting](specs/2026-12-06-source-formatting.md) | Apply the exact Prettier settings in a formatting-only commit. |
| 2 | [Unify local checks](specs/2026-12-06-unify-local-checks.md) | Run TypeScript, ESLint and Prettier checks together. |
| 3 | [Tighten ESLint and TypeScript checks](specs/2026-12-06-tighten-eslint-and-typescript.md) | Enable strict equality, array shorthand, unused checks and the file length limit. |
| 4 | [Require explicit type-only imports](specs/2026-12-06-require-type-only-imports.md) | Enable the rule and apply its targeted fixes. |
| 5 | [Document DYELry’s code conventions](specs/2026-12-06-document-dyelry-conventions.md) | Write the short project-specific `AGENTS.md`. |
| 6 | [Standardize regular source filenames](specs/2026-12-06-standardize-source-filenames.md) | Rename five shared hook files and update consumers. |
| 7 | [Standardize interface and type names](specs/2026-12-06-standardize-type-names.md) | Require `I` on interfaces and `T` on type aliases. |
| 8 | [Prefer imports from defining modules](specs/2026-12-06-prefer-direct-imports.md) | Ban re-exports and import directly from defining modules. |
| 9 | [Replace workout enums and migrate saved data](specs/2026-12-06-migrate-persisted-enums.md) | Add stable workout strings, versioned storage and compatibility tests. |

## Component placement and imports

[Colocate components and shorten imports](specs/2026-12-06-colocate-components-and-alias-imports.md) defines component ownership, the `@/` alias, and the source lint rule for chained parent imports.

## Navigation

- [Derive tab-bar visibility from the active route](stories/2026-12-07-derive-tab-bar-visibility-from-route/story.md) makes the tabs layout hide the bar on the session timer route.
- [Keep editors open when workout writes fail](stories/2026-12-07-navigate-after-successful-workout-writes/story.md) gives navigation handlers a confirmed save or delete outcome.
- [Make Back navigation predictable](stories/2026-12-07-make-back-navigation-predictable/story.md) follows the write-outcome work and defines draft handling and Sessions as the home tab.
- [Flatten the Session and Template stacks](stories/2026-12-07-flatten-session-and-template-stacks/story.md) follows both behavior fixes and keeps one stack per workout tab.

## Settings and appearance

- [Add a profile menu and Settings screen](stories/2026-12-07-add-profile-menu-and-settings/story.md) adds the header profile control and opens the same Settings screen from the profile picker.
- [Centralize theme-sensitive UI colors](stories/2026-12-07-centralize-ui-colors/story.md) gives the app a shared light palette.
- [Add Light, Dark, and System appearance settings](stories/2026-12-07-add-appearance-preference/story.md) follows the Settings screen and shared palette work.

## Source linting

- [Include tooling and tests in lint and formatting checks](stories/2026-12-06-check-tooling-and-tests/story.md) brings root configs, local rules, and tests into the standard checks.
- [Convert local rules and tests to TypeScript](stories/2026-12-06-convert-rules-and-tests-to-typescript/story.md) follows that scope expansion and brings local rule and test code into type checking.
- [Enforce Expo-aware source filenames](stories/2026-12-06-enforce-expo-aware-filenames/story.md) checks kebab-case filenames and recognizes Expo Router’s route naming conventions.
- [Use `attempt` helpers for app errors](stories/2026-12-06-use-attempt-for-app-errors/story.md) adds shared helpers and enforces their use with `prefer-attempt`. Start after the persistent-storage migration is merged and verified.
- [Prefer functional iteration](stories/2026-12-06-prefer-functional-iteration/story.md) replaces all forms of `for` in authored app source and enforces the rule with ESLint.
- [Enforce named object types](stories/2026-12-07-enforce-named-object-types/story.md) replaces inline object types with named declarations and adds ESLint enforcement.

## Persistent storage

[Move workout data to persistent storage](specs/2026-12-06-move-workout-data-to-documents.md) defines the authoritative document stores and records the verified legacy upgrade path. Use its [Android build and startup harness](specs/2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness) for SDK 54 maintenance verification.

## Workout stores and backups

- [Share session and template store actions](stories/2026-12-06-share-session-and-template-store-actions/story.md) gives both workout editors one implementation for their store mutations.
- [Share ImpEx backup controls](stories/2026-12-06-share-impex-backup-controls/story.md) uses one section component for the three collections.
- [Confirm the selected backup before replacing data](stories/2026-12-06-confirm-selected-backup/story.md) shows the file, collection, and profile after validation. Implement this after the ImpEx controls refactor.
- [Remove the custom storage JSON parser](stories/2026-12-07-remove-store-json-parser/story.md) uses standard JSON parsing in the workout and profile decoders.

## Dependency updates

The versions and advisories in these work items reflect the December 6, 2026 review. Recheck release ages, peer ranges, and current advisories before implementation. Use exact direct pins and review lockfile changes. Run a frozen-lockfile install and `bun run check` for each implementation. For security work, compare the audit before and after the update.

Start with Zod and Babel and the compatible transitive fixes. Apply SDK 54 maintenance after the storage move. Verify native compatibility before adopting the larger framework, styling, and toolchain changes. Each work item has its own scope and verification.

| Work item | Focus |
| --- | --- |
| [Patch Zod and Babel security advisories](specs/2026-12-06-patch-zod-and-babel.md) | Security patches |
| [Apply Expo SDK 54 maintenance patches](specs/2026-12-06-apply-expo-54-maintenance-patches.md) | SDK 54 security and reliability |
| [Remediate locked dependency advisories](specs/2026-12-06-remediate-locked-dependency-advisories.md) | Transitive security fixes |
| [Pin the Android build CLI](specs/2026-12-06-pin-eas-cli.md) | Build reproducibility |
| [Upgrade the translation libraries together](specs/2026-12-06-upgrade-translation-dependencies.md) | Runtime security and localization |
| [Update TanStack Form](specs/2026-12-06-upgrade-tanstack-form.md) | Form behavior |
| [Update Zustand and Immer](specs/2026-12-06-upgrade-persisted-store-dependencies.md) | State and persistence |
| [Refresh NativeWind 4 and Tailwind 3](specs/2026-12-06-refresh-nativewind-tailwind.md) | Styling and Metro |
| [Upgrade the ESLint toolchain](specs/2026-12-06-upgrade-eslint-toolchain.md) | Supported lint tooling |
| [Refresh Prettier and its formatting baseline](specs/2026-12-06-refresh-prettier.md) | Formatting |
| [Update the TypeScript toolchain](specs/2026-12-06-upgrade-typescript-toolchain.md) | Type checking |
| [Upgrade Expo and its native dependency set](stories/2026-12-06-upgrade-expo-sdk-and-native-dependencies/story.md) | SDK and native tooling |
