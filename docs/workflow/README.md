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

## Ideas

- [Share and follow training programs](ideas/2026-12-28-share-training-programs.md) explores an open file format and how to follow the same workouts on a calendar or at your own pace.

## Active stories

- [Mirror app source in unit tests](stories/2026-12-27-mirror-source-in-unit-tests/README.md) organizes Bun tests by owner and covers the Library copy regression.
- [Automate Android workout flows on the Fold7 emulator](stories/2026-12-27-automate-android-workout-flows/README.md) adds repeatable end-to-end checks with disposable data.
- [Control the set timer by voice](stories/2026-12-07-control-set-timer-by-voice/README.md) covers hands-free GO and STOP, stop timing, and gym testing.
- [Bodyweight training](#bodyweight-training) covers logging, plans, prefill, reports, backups and a separate history review.

## Bodyweight training

Keep ordinary weight entry simple. For a bodyweight set, apply the exercise percentage to body weight, then add the full resistance or subtract the full assistance. The original inputs stay available for corrections.

| Order | Story | Outcome | Requires |
| --- | --- | --- | --- |
| 1 | [Track bodyweight loads](stories/2026-12-28-track-bodyweight-loads/README.md) [Questions](stories/2026-12-28-track-bodyweight-loads/questions.md) | Represent body weight and external load separately. Keep old files readable and restorable. | None |
| 2 | [Configure bodyweight exercises](stories/2026-12-28-configure-bodyweight-exercises/README.md) | Show the percentage only when Bodyweight exercise is checked. | 1 |
| 3 | [Log bodyweight sets](stories/2026-12-28-log-bodyweight-sets/README.md) [Questions](stories/2026-12-28-log-bodyweight-sets/questions.md) | Enter body weight, choose the adjustment and check the effective load. | 1, 2 |
| 4 | [Plan bodyweight sets](stories/2026-12-28-plan-bodyweight-sets/README.md) [Questions](stories/2026-12-28-plan-bodyweight-sets/questions.md) | Preserve the intended resistance or assistance across Template copies. | 1, 3 |
| 5 | [Prefill bodyweight sets](stories/2026-12-28-prefill-bodyweight-sets/README.md) | Reuse body weight across exercises and match adjustments by exercise and side. | 3, 4 |
| 6 | [Report bodyweight progress](stories/2026-12-28-report-bodyweight-progress/README.md) [Questions](stories/2026-12-28-report-bodyweight-progress/questions.md) | Use effective load for new sets and explain mixed history in Progress. | 1, 3 |
| 7 | [Reconstruct bodyweight history](stories/2026-12-28-reconstruct-bodyweight-history/README.md) [Questions](stories/2026-12-28-reconstruct-bodyweight-history/questions.md) | Review old entries against evidence, preview differences and rehearse a reversible conversion. | Start with the inventory. Rehearsal needs 1, 4 and 6. |

The history inventory can begin independently. File compatibility must work without reconstructing past workouts. Before releasing the new set editor, verify that saving, copying, restoring and reporting all preserve the meaning of the same set. Resolve the linked questions before promoting each affected story. Use synthetic records for development and keep personal files outside the repository.

For implementation, run `bun run check`, `bun test` and `git diff --check`. Check local Markdown links. Apply the [redesign checks](#redesign-checks) to the affected screens, including Android at Fold7 cover width and 320 dp with enlarged text. Record iOS checks when available.

## Redesign stories

Start with the regular phone layout, including the Fold7 cover. Keep the existing Session or Template > Exercise > Set hierarchy. Each screen should make the current action easy to see and reach. Users can log a structured workout with minimal setup and add exercise details later.

The numbers suggest an implementation order. "Requires" lists the direct dependencies. Stories 1-10 cover the phone redesign. Prefilling is a separate behavior change. Validate the phone layout before adding the wide view, which can proceed independently of prefilling. Resolve any linked questions before promoting a story to a task.

| Order | Story | Scope | Requires |
| --- | --- | --- | --- |
| 1 | [Shared phone controls](specs/2026-12-27-redesign-phone-ui.md) | Shared controls, theme, profile selection and Settings | None |
| 2 | [Organize Sessions, Library and Progress](specs/2026-12-27-organize-training-tabs.md) | Three tabs, Library selector, profile menu and backup access | 1 |
| 3 | [Browse and edit weekly sessions](specs/2026-12-27-browse-weekly-sessions.md) | Weekly list, date selection and Session editor | 2 |
| 4 | [Find templates and exercises in Library](specs/2026-12-27-search-workout-library.md) | Full-collection search and filters for two separate lists | 2 |
| 5 | [Edit exercise data in one place](specs/2026-12-27-redesign-exercise-data.md) | Tracking, unilateral status and muscle distribution | 4 |
| 6 | [Navigate exercises and sets in a workout](specs/2026-12-27-navigate-workout-details.md) | Session and Template hierarchy, exercise entry and set history | 3, 4 |
| 7 | [Focus the screen on the set timer](specs/2026-12-27-focus-set-timer.md) | Manual Start, Stop, resume and confirmation | 6 |
| 8 | [Enter and correct set details](specs/2026-12-27-redesign-set-entry.md) | Weight, reps, time, side, effort and corrections | 6 |
| 9 | [Choose the reporting period in Progress](specs/2026-12-27-choose-progress-period.md) | Whole local calendar days, custom dates and adjacent periods | 2 |
| 10 | [Inspect sets by muscle and exercise](specs/2026-12-27-inspect-training-progress.md) | Muscle and exercise reports, breakdowns and coverage | 5, 9 |
| 11 | [Prefill set details from workout history](specs/2026-12-27-prefill-set-details.md) | Weight and reps from the same exercise and, for unilateral sets, the same side. Enabled by default. | 8 |
| 12 | [Show adjacent workout levels on wide screens](specs/2026-12-27-adapt-workouts-to-wide-screens.md) | Adjacent levels on wide windows, including the unfolded Fold7 | 7, 8 |

### Redesign checks

- Keep controls readable with large text and shaky hands. Check Light, Dark and System, English and Russian, long names, empty states and the keyboard. Check screen reader labels and focus for changed controls. Avoid repeated titles, decorative images and redundant actions.
- Make lists that can grow beyond ten items searchable or filterable. Match the full collection within the chosen scope. Preserve identity, selection and position when returning from a detail screen.
- Preserve structured workout data, existing backup compatibility and profile boundaries. Keep edits reversible where possible. Protect recorded times, deletion, replacement and unsaved changes. Test failed writes with disposable data.
- For each implementation, run `bun run check`, `bun test` and `git diff --check`. Verify affected flows on Android at narrow phone and Fold7 cover widths. Record iOS checks when available. Include before and after captures of changed screens in review.
- Keep each change scoped to its story. When promoting an item, update its index entry and any dependent links. Voice recognition, changes to Stop timing and historical trend charts are outside this redesign.

## Progress redesign

Keep the [reporting period](specs/2026-12-27-choose-progress-period.md), [recorded workload](specs/2026-12-07-track-tension-time.md#progress-metrics) and [existing reports](specs/2026-12-27-inspect-training-progress.md) intact. The new overview answers how much work each muscle received and how it compares with the current profile's own goals. Follow the [redesign checks](#redesign-checks) for every screen change. Historical trends and new workload formulas are separate work.

| Order | Item | Outcome | Requires |
| --- | --- | --- | --- |
| 1 | [Summarize muscle progress](specs/2026-12-27-summarize-muscle-progress.md) | Period totals and weekly averages for Sets, Volume and Tension | Existing reports |
| 2 | [Browse muscle metrics](specs/2026-12-27-browse-muscle-metrics.md) | Metric switch, searchable list and one muscle detail | 1 |
| 3 | [Explore the muscle map](specs/2026-12-27-explore-muscle-map.md) | Seven-day periods show front and back regions linked to the list | 2 |
| 4 | [Edit weekly muscle targets](specs/2026-12-27-edit-weekly-muscle-targets.md) | Optional ranges per muscle and metric, isolated by profile | 2 |
| 5 | [Compare muscle targets](specs/2026-12-27-compare-muscle-targets.md) | Weekly comparisons with separate side results for Volume and Tension | 3 and 4 |

## Progression charts

Progress opens on Muscles. Exercises shares the same dates. Keep one selected subject and one chart in focus on a phone. Preserve the weekly map and target comparisons for exactly seven local dates. Follow the [redesign checks](#redesign-checks) for screen changes.

Both charts use the same selection controls. The table records the implementation order and dependencies.

| Order | Item | Outcome | Requires |
| --- | --- | --- | --- |
| 1 | [Calculate exercise trends](specs/2026-12-27-calculate-exercise-trends.md) | One point per exercise per Session with the sets behind it | Existing periods |
| 2 | [Calculate muscle trends](specs/2026-12-27-calculate-muscle-trends.md) | Calendar totals, partial periods and traceable Sessions | Existing muscle reports |
| 3 | [Organize Progress navigation](specs/2026-12-27-organize-progress-navigation.md) | Muscles and Exercises share a period and retain report details | Existing overview and reports |
| 4 | [Chart exercise progress](specs/2026-12-27-chart-exercise-progress.md) | One selectable Session trend for each exercise measure | 1 and 3 |
| 5 | [Chart muscle progress](specs/2026-12-27-chart-muscle-progress.md) | Inspect one muscle over time without changing the weekly map | 2, 3 and 4 |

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

- [Derive tab-bar visibility from the active route](specs/2026-12-07-derive-tab-bar-visibility-from-route.md) makes the tabs layout hide the bar on the session timer route.
- [Keep editors open when workout writes fail](specs/2026-12-07-navigate-after-successful-workout-writes.md) gives navigation handlers a confirmed save or delete outcome.
- [Make Back navigation predictable](specs/2026-12-07-make-back-navigation-predictable.md) defines draft handling, owning-route exits, and Sessions as the home tab.
- [Flatten the Session and Template stacks](specs/2026-12-07-flatten-session-and-template-stacks.md) defines the single stack and owner-based Back behavior in each workout tab.

## Settings and appearance

- [Add a profile menu and Settings screen](specs/2026-12-07-add-profile-menu-and-settings.md) defines the profile controls, shared Settings, and signed-out navigation.
- [Centralize theme-sensitive UI colors](specs/2026-12-07-centralize-ui-colors.md) defines the shared light palette and records Android pixel parity.
- [Add Light, Dark, and System appearance settings](specs/2026-12-07-add-appearance-preference.md) defines the app-wide preference, theme palettes, and native appearance behavior.

## Source linting

- [Include tooling and tests in lint and formatting checks](specs/2026-12-06-check-tooling-and-tests.md) brings root configs, local rules, and tests into the standard checks.
- [Convert local rules and tests to TypeScript](specs/2026-12-06-convert-rules-and-tests-to-typescript.md) brings local rules and tests into type checking through a separate tooling project.
- [Enforce Expo-aware source filenames](specs/2026-12-06-enforce-expo-aware-filenames.md) checks kebab-case filenames and recognizes Expo Router’s route naming conventions.
- [Use `attempt` helpers for app errors](specs/2026-12-06-use-attempt-for-app-errors.md) defines typed error results, `prefer-attempt` enforcement, and cleanup after failed operations.
- [Prefer functional iteration](specs/2026-12-06-prefer-functional-iteration.md) defines the ESLint ban on all forms of `for` in authored app source and the traversal behavior it preserves.
- [Enforce named object types](specs/2026-12-07-enforce-named-object-types.md) defines where authored TypeScript requires named object types.

## Persistent storage

[Move workout data to persistent storage](specs/2026-12-06-move-workout-data-to-documents.md) defines the authoritative document stores and records the verified legacy upgrade path. Use its [Android build and startup harness](specs/2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness) for SDK 54 maintenance verification.

## Workout stores and backups

- [Track tension time](specs/2026-12-07-track-tension-time.md) defines timed sets, weekly tension time, estimated load exposure, and the version 2 workout format.
- [Share session and template store actions](specs/2026-12-06-share-session-and-template-store-actions.md) gives both workout editors one implementation for their store mutations.
- [Share ImpEx backup controls](specs/2026-12-06-share-impex-backup-controls.md) defines the common layout and backup actions for the three collections.
- [Confirm the selected backup before replacing data](specs/2026-12-06-confirm-selected-backup.md) defines the post-selection confirmation and destination handling.
- [Remove the custom storage JSON parser](specs/2026-12-07-remove-store-json-parser.md) records standard JSON parsing in the workout and profile decoders.

## Dependency updates

Recheck release ages, peer ranges and current advisories before implementation. Use exact direct pins, respect the [seven-day release age](../../bunfig.toml) and review lockfile changes. Run a frozen-lockfile install, `bun run check` and `bun test` for each implementation. For security work, compare the unfiltered audit before and after the update.

The [December 28 review](specs/2026-12-28-refresh-project-dependencies.md) covers Bun, security fixes and application and development dependencies. Recheck the Expo SDK 58 package group separately from December 30. Verify native compatibility before adopting framework, styling and toolchain changes.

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
| [Upgrade Expo and its native dependency set](specs/2026-12-06-upgrade-expo-sdk-and-native-dependencies.md) | SDK and native tooling |
