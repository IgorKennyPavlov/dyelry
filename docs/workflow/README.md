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

Verification notes keep the original commit IDs used for builds and tests. Each linked ID opens the commit with identical files in the history normalized on 2026-12-29.

## Ideas

- [Explore gamification](ideas/2026-12-29-explore-gamification.md) asks whether experience points and levels would make it more rewarding to keep training.
- [Explore fitness tracker integration](ideas/2026-12-29-explore-fitness-tracker-integration.md) looks at what a tracker and DYELry could share to save duplicate entry.
- [Compare program targets and results](ideas/2026-12-30-compare-program-targets-and-results.md) asks whether a report across Sessions would help lifters review a program.
- [Share selected training history](ideas/2026-12-31-share-selected-training-history.md) explores sending a coach selected Sessions or exercises with optional notes and prescribed targets.

## Open tasks

- [Investigate React Compiler](tasks/2027-01-01-investigate-react-compiler.md) before deciding whether to enable it or remove manual memoization.

## Navigation prototype

[React Navigation comparison](specs/2026-12-29-prototype-react-navigation.md) records this branch's screen ownership, measured code and bundle size, Android checks and incoming link limitations. Earlier verification sections describe their original builds, including the Expo Router paths on main.

## Workout implementation and active stories

- [Workout implementation order](#workout-implementation-order) covers the nine stories below and their combined review.
- [Control the set timer by voice](stories/2026-12-07-control-set-timer-by-voice/README.md) covers hands-free GO and STOP, stop timing, and gym testing.

### Workout implementation order

These nine changes build on [previous-set prefill](specs/2026-12-27-prefill-set-details.md). The linked specs describe the integrated local build. Voice control remains a separate story.

| Order | Current spec | Behavior |
| --- | --- | --- |
| 1 | [Introduce Movements](specs/2026-12-31-introduce-movements.md) | One set of names for Library, workout entry and saved definitions. |
| 2 | [Protect changes to Movement settings](specs/2026-12-31-protect-movement-settings.md) | Preview actual effects, offer backup and confirm losses before applying changes. |
| 3 | [Rename and merge Movements](specs/2026-12-31-rename-and-merge-exercises.md) | Compare both configurations and protect existing history. Reuse the comparison during Program import. |
| 4 | [Explain the set effort scale](specs/2026-12-31-explain-set-effort.md) | Keep five ratings and offer examples in the ordinary editor. |
| 5 | [Copy set values from history](specs/2026-12-30-copy-set-values-from-history.md) | Read the latest ten sets before Start and copy compatible values after Stop. |
| 6 | [Compose workouts from Templates](specs/2026-12-31-compose-workouts-from-templates.md) | Optional prescriptions, independent copies, guided sequences, deferred entry and history groups. |
| 7 | [Record drop sets](specs/2026-12-31-record-drop-sets.md) | Apply the sequence controls to consecutive stages in one Exercise. |
| 8 | [Alternate exercises in supersets](specs/2026-12-31-alternate-exercises-in-supersets.md) | Use the same controls across Exercises, including rounds with drop sets. |
| 9 | [Share and follow training programs](specs/2026-12-28-share-training-programs.md) | Exchange a portable program, resolve conflicts and take self-paced steps into independent Sessions. |

The [Template work](specs/2026-12-31-compose-workouts-from-templates.md#implementation) has separate specs for targets and copying, sequence construction, then recording, history and recovery. [Programs](specs/2026-12-28-share-training-programs.md#implementation) has separate specs for format and validation, storage and exchange, Library and Session creation, then target display, cues and end-to-end checks.

### One review for all nine stories

The [redesign checks](#redesign-checks) cover one integrated build. Review all nine changes together. Try history copying, Template target choices, a grouped sequence, deferred results across rounds, interruption, resumption and taking a Program step. Check the initial stage count, round count, preferred copy mode, single-member group retention and the destination after Save.

The local gallery uses synthetic data. For each changed screen compare the same profile and viewport before and after. New controls appear in the order of use. The English captures use 411 dp and the dark theme. The Russian captures use 320 dp, 130% text and the light theme.

| Gallery section | Include |
| --- | --- |
| Movements and recording | Name-only creation, settings removal, a merge conflict and its loss preview, effort help, prefill and deliberate copying. |
| Planning and lifting | Template insertion, Order, Results and Groups, stage and round timers, pending details, resumption, early exit and expanded history. |
| Programs | Import preview, conflicting definitions, Next and Taken, the end of a program, targets beside actual results and a successful share and reimport. |

The silent local video follows [Upper + Lower](../programs/v1/upper-lower.dyelry.json) through import, one guided round and the saved results. The gallery also shows every step.

### Integrated verification

The Android QA build uses `9becb68` on top of local main `3cb74e3`. The comparison build uses `0d6292a`, before scoped prefill. Both use a separate test package. Their Android permissions match.

Type checking, lint, formatting, local workflow links and 323 Bun tests passed. The [Android suite](../../README.md#android-checks) passed 16 cases at each width, including the scoped suggestions, effort help, backup and recovery and taking Program steps.

All 42 capture runs passed on disposable Fold7 API 36 emulators with synthetic data. The gallery has 228 integrated screens and 22 matching baseline screens. An offline receiver checked the exact shared Program bytes on both layouts. Importing the file again created an independent copy with no personal marks.

Android logged the [timed cues](specs/2026-12-31-guide-program-recording.md), with audio output disabled. Audible quality, background delivery, TalkBack speech, physical devices and iOS remain unverified. The defaults and guided Save destination await the combined trial.

### Controls and effort review

The January 1 follow-up uses local QA build `ecac9b7`. The [phone UI](specs/2026-12-27-redesign-phone-ui.md) now documents the shared icons, selects, drawers and bottom tabs. The [effort guide](specs/2026-12-31-explain-set-effort.md) gives percentage examples and distinguishes a missed single from a completed rep with poor form.

Type checks, lint, formatting and 325 Bun tests passed. Targeted Fold7 runs across the review commits covered both widths, including English dark and Russian light with enlarged text. Checks included recording both Failed cases, copying from history, moving between stages, selecting targets, expanding groups, reviewing Movement changes and resolving a Program import conflict. The full suite results above belong to the December build.

The [Max weight correction](specs/2026-12-27-calculate-exercise-trends.md) is in local QA build `481aba5`. All 328 Bun tests and local checks passed. On both Fold7 layouts a completed 90 kg single marked Failed kept the period high over misses at 100 and 110 kg. The session with only the 110 kg miss showed a gap and retained the recorded set.

Build `cf2f73b` moves Close into the [shared sheet header](../../src/shared/components/details-sheet.tsx). At 411 dp in English and 320 dp in Russian with enlarged text, the X had a 48 x 48 dp tap target. After dismissing both history sheets, reopening Copy from history and choosing 65 kg x 8, the draft kept both values through opening and closing the effort guide. On the narrow screen the header stayed in place while the guide scrolled. The checks also covered the Template picker, copy options, stage and superset targets and the Program menu.

## Profile storage and ImpEx

The first launch with UUID storage starts with an empty profile list and default settings. Closed testers start fresh. Old internal files stay untouched. Import distinguishes [shared Programs](specs/2026-12-28-share-training-programs.md) from portable backups with current collection formats.

1. [Profile storage](specs/2026-12-30-isolate-profile-storage.md) keeps each profile's workouts and weekly targets under its own UUID. Shared settings live in `settings.json`.
2. [Selective backup and restore](specs/2026-12-28-back-up-profile-preferences.md) covers the portable format, preview, atomic replacement and Settings > Manage data.
3. [Original file recovery](specs/2026-12-30-recover-unreadable-workout-files.md) lets a user save unreadable profile files from a load or export error.

The three specs record local checks and the [full Android suite](../../README.md#android-checks) at both Fold7 widths with synthetic data. Follow the [redesign checks](#redesign-checks) for screen changes.

### One-time personal restore

Keep this work outside the app and Git. Closed testers have no migration steps.

1. Use private copies of the reviewed workout data. Check for any later workouts, edits, weekly targets or settings to retain. Keep the originals intact.
2. Assemble a [portable backup](specs/2026-12-28-back-up-profile-preferences.md#portable-file) outside the app. Convert any outdated payloads to the current schema before wrapping them. Verify Import on a separate private emulator and compare the result after a cold restart. Keep personal files out of automated fixtures and test evidence.
3. Before updating the phone, check for changes since verification. Refresh and verify the backup if needed. Create a profile on the new build, import the verified backup and compare it with the originals after restart.

## Test organization

- [Mirror app source in unit tests](specs/2026-12-27-mirror-source-in-unit-tests.md) organizes Bun tests by owner and covers the Library copy regression.
- [Automate Android workout flows on the Fold7 emulator](specs/2026-12-27-automate-android-workout-flows.md) adds repeatable end-to-end checks with disposable data.

## Bodyweight training

Keep ordinary weight entry simple. For a bodyweight set, apply the current exercise percentage to body weight, then add the full resistance or subtract the full assistance. Editing the percentage recalculates results. Turning off bodyweight tracking requires confirmation before replacing the separate inputs with a single Weight.

| Order | Item | Outcome | Requires |
| --- | --- | --- | --- |
| 1 | [Track bodyweight loads](specs/2026-12-28-track-bodyweight-loads.md) | Represent body weight and external load separately. Validate version 3 Sessions and Exercise Data independently. | None |
| 2 | [Configure bodyweight exercises](specs/2026-12-28-configure-bodyweight-exercises.md) | Edit the percentage or confirm conversion to ordinary weights when turning tracking off. | 1 |
| 3 | [Log bodyweight sets](specs/2026-12-28-log-bodyweight-sets.md) | Enter body weight, choose the adjustment and locate sets with negative effective loads. | 1, 2 |
| 4 | [Simplify workout Templates](specs/2026-12-28-plan-bodyweight-sets.md) | Keep exercise order, set count and side. Use workout history for weights and reps. | 1 |
| 5 | [Prefill bodyweight sets](specs/2026-12-28-prefill-bodyweight-sets.md) | Reuse body weight across exercises and match adjustments by exercise and side. | 3, 4 |
| 6 | [Report bodyweight progress](specs/2026-12-28-report-bodyweight-progress.md) | Calculate effective load the same way for reconstructed and new sets. | 1, 3 |
| 7 | [Reconstruct bodyweight history](specs/2026-12-28-reconstruct-bodyweight-history.md) | Validate the reviewed copy and keep the original exports intact. | 1, 6 |

Logging and restoring Sessions and Exercise Data work independently of the one-time history review. Keep personal records outside the repository and use synthetic data for development. Before replacing live data, check for later edits or workouts and reconcile them with the reviewed copy.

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
| 11 | [Prefill from previous set](specs/2026-12-27-prefill-set-details.md) | Weight and reps from this Exercise and, for unilateral sets, the same side. Enabled by default. | 8 |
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

- [Launch artwork](specs/2026-12-29-refresh-launch-artwork.md) covers the shared barbell mark, icon masks, native startup theme and Google Play listing.
- [Add a profile menu and Settings screen](specs/2026-12-07-add-profile-menu-and-settings.md) defines the profile controls, shared Settings, and signed-out navigation.
- [Centralize theme-sensitive UI colors](specs/2026-12-07-centralize-ui-colors.md) defines the shared light palette and records Android pixel parity.
- [Add Light, Dark, and System appearance settings](specs/2026-12-07-add-appearance-preference.md) defines the app-wide preference, theme palettes, and native appearance behavior.

## Source linting

- [Include tooling and tests in lint and formatting checks](specs/2026-12-06-check-tooling-and-tests.md) brings root configs, local rules, and tests into the standard checks.
- [Convert local rules and tests to TypeScript](specs/2026-12-06-convert-rules-and-tests-to-typescript.md) brings local rules and tests into type checking through a separate tooling project.
- [Enforce kebab-case source filenames](specs/2026-12-06-enforce-expo-aware-filenames.md) applies the same rule to screens, navigators and other source files.
- [Use `attempt` helpers for app errors](specs/2026-12-06-use-attempt-for-app-errors.md) defines typed error results, `prefer-attempt` enforcement, and cleanup after failed operations.
- [Prefer functional iteration](specs/2026-12-06-prefer-functional-iteration.md) defines the ESLint ban on all forms of `for` in authored app source and the traversal behavior it preserves.
- [Enforce named object types](specs/2026-12-07-enforce-named-object-types.md) defines where authored TypeScript requires named object types.

## Persistent storage

[Move workout data to persistent storage](specs/2026-12-06-move-workout-data-to-documents.md) records the retired name-based layout. [UUID profile storage](specs/2026-12-30-isolate-profile-storage.md) defines the current paths. Use its [Android build and startup harness](specs/2026-12-06-move-workout-data-to-documents.md#android-build-and-startup-harness) for SDK 54 maintenance verification.

## Workout stores and backups

- [Track tension time](specs/2026-12-07-track-tension-time.md) defines timed sets, weekly tension time, estimated load exposure, and the version 2 workout format.
- [Share session and template store actions](specs/2026-12-06-share-session-and-template-store-actions.md) gives both workout editors one implementation for their store mutations.
- [Share ImpEx backup controls](specs/2026-12-06-share-impex-backup-controls.md) records the original controls, superseded by [selective backup and restore](specs/2026-12-28-back-up-profile-preferences.md).
- [Confirm the selected backup before replacing data](specs/2026-12-06-confirm-selected-backup.md) defines the post-selection confirmation and destination handling.
- [Remove the custom storage JSON parser](specs/2026-12-07-remove-store-json-parser.md) records standard JSON parsing in the workout and profile decoders.

## Dependency updates

The [Bun dependency audit](specs/2026-12-29-audit-bun-dependencies.md) checks the lockfile in GitHub Actions. See the [January 1 SDK 58 review](specs/2027-01-01-review-expo-dependencies.md) for the baseline and the [SDK 58 update](specs/2027-01-01-update-expo-sdk-58.md) for the applied changes and verification.

Recheck these open tasks when their releases reach seven days. Times are in UTC, rounded up to the next minute.

- [Build and lint file matchers](tasks/2027-01-01-refresh-file-matchers.md) - January 1, 2027 at 21:30.
- [EAS archive handling](tasks/2027-01-01-refresh-eas-archives.md) - January 3 at 01:00.
- [Expo and EAS signing dependencies](tasks/2027-01-01-refresh-signing-dependencies.md) - January 3 at 18:30.
- [SVG and build tool parents](tasks/2027-01-01-review-dependency-parents.md) - when compatible parent releases or backports qualify.

Recheck release ages, peer ranges and current advisories before implementation. Use exact direct pins, respect the [seven-day release age](../../bunfig.toml) and review lockfile changes. Run a frozen-lockfile install, `bun run check` and `bun test` for each implementation. For security work, compare the unfiltered audit before and after the update.

The [December 28 review](specs/2026-12-28-refresh-project-dependencies.md) covers Bun, security fixes and application and development dependencies. Verify native compatibility before adopting framework, styling and toolchain changes.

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
