# Open Questions

- [ ] **Where should feature-owned components live outside the route tree?**
  - **Why it matters.** The current feature folders live under `src/components`. A separate `src/features` tree would make the ownership boundary clearer and cause more file moves.
  - **Proposal for discussion.** Keep the existing feature folders for the first pass. Make the ownership tiers clear with the timer and set editor, and move modules whose current locations misrepresent their consumers.

- [ ] **Should ESLint reject chained parent imports across all of `src/`?**
  - **Why it matters.** A source-wide rule prevents the pattern from returning. Its initial pass covers 125 imports including route, UI, and store code.
  - **Proposal for discussion.** Use a single `@/` alias and reject paths beginning with `../../` across authored source. Keep short relative paths within the same owner. If the migration should stay smaller, start with routes and the affected feature modules.
