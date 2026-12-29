# Document DYELry’s code conventions

The root `AGENTS.md` defines the contributor conventions for DYELry’s native app. [Contributor guidance](../../../AGENTS.md)

- The session feature groups exercises and sets together. The session list and its items reuse shared NativeWind classes. [Session components](../../../src/app/workouts) [Shared styles](../../../src/shared/styles)
- The exercise editor validates its draft with Zod before saving. The session list supplies the selected date to the date picker, which controls its own visibility. [Exercise editor](../../../src/app/workouts/exercise-editor/exercise-editor-screen.tsx) [Zod schemas](../../../src/shared/schemas.ts) [Session list](../../../src/app/sessions/session-list/session-list.tsx) [Date picker](../../../src/shared/components/forms/date-picker.tsx)
- Each navigator explicitly registers its child screens and stacks. [App routes](../../../src/app)

## Verification

The guidance was checked against the linked native source. `bun run check` passed with Bun 1.4.2 using the primary checkout’s installed dependencies. [Local check spec](2026-12-06-unify-local-checks.md)
