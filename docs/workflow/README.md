# DYELry Development Workflow

Keep each work item in one stage. Markdown holds its current scope, decisions and verification.

| Stage | Location | What belongs there |
| --- | --- | --- |
| Idea | `ideas/` | Raw findings and possible directions |
| Story | `stories/YYYY-MM-DD-short-title/` | User value, scope, acceptance direction, `questions.md` and a `plan/` |
| Task | `tasks/YYYY-MM-DD-short-title.md` | Resolved scope, implementation, acceptance criteria and validation |
| Spec | `specs/YYYY-MM-DD-short-title.md` | Current behavior, contracts, source references and verification |

Check for an existing item before adding one. Resolve or explicitly discard material questions before starting a task. Keep the dated title and remove the previous stage’s document in the same change that adds the next one. Write the final spec as the current contract. If part of a story is taken out of scope, return that part to `ideas/` if it is still worth exploring.

## Code-style migration

Each implementation row is planned as its own commit. Start with formatting so later diffs focus on rules or behavior. Type-only imports and the hook renames can land before direct imports. The enum migration can proceed once its data decisions are settled, independently of the type-name and re-export decisions.

| Order | Story | Commit scope |
| --- | --- | --- |
| 1 | [Adopt DYELry source formatting](stories/2026-12-06-source-formatting/story.md) | Apply the exact Prettier settings in a formatting-only commit. |
| 2 | [Unify local checks](stories/2026-12-06-unify-local-checks/story.md) | Run type checking, Expo lint and format checks together. |
| 3 | [Tighten ESLint and TypeScript checks](stories/2026-12-06-tighten-eslint-and-typescript/story.md) | Enable strict equality, array shorthand, unused checks and the file length limit. |
| 4 | [Require explicit type-only imports](stories/2026-12-06-require-type-only-imports/story.md) | Enable the rule and apply its targeted fixes. |
| 5 | [Document DYELry’s code conventions](stories/2026-12-06-document-dyelry-conventions/story.md) | Write the short project-specific `AGENTS.md`. |
| 6 | [Standardize regular source filenames](stories/2026-12-06-standardize-source-filenames/story.md) | Rename five shared hook files and update consumers. |
| 7 | [Standardize interface and type names](stories/2026-12-06-standardize-type-names/story.md) | Decide whether to require `I` and `T` prefixes. |
| 8 | [Prefer imports from defining modules](stories/2026-12-06-prefer-direct-imports/story.md) | Resolve the re-export policy and migrate internal consumers. |
| 9 | [Replace workout enums and migrate saved data](stories/2026-12-06-migrate-persisted-enums/story.md) | Ship the type conversion, persistence migration and compatibility tests together. |

The formatter settings and separate commits are agreed. Replacing the three enums and migrating saved records are agreed. The remaining policy and compatibility decisions are in the [type-name](stories/2026-12-06-standardize-type-names/questions.md), [re-export](stories/2026-12-06-prefer-direct-imports/questions.md), and [stored-data](stories/2026-12-06-migrate-persisted-enums/questions.md) questions.
