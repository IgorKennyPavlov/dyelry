# Document DYELry’s code conventions

The root `AGENTS.md` defines the contributor conventions for DYELry’s native app. [Contributor guidance](../../../AGENTS.md)

- The session feature groups exercises and sets together. The session list and its items reuse shared NativeWind classes. [Session components](../../../src/features/workouts) [Shared styles](../../../src/global/styles)
- The exercise editor validates its draft with Zod before saving. The session list supplies the selected date to the date picker, which controls its own visibility. [Exercise editor](../../../src/features/workouts/exercises/exercise-editor.tsx) [Zod schemas](../../../src/global/schemas.ts) [Session list](../../../src/features/workouts/session/session-list.tsx) [Date picker](../../../src/components/forms/date-picker.tsx)
- The route tree shows Expo Router’s layout files, route groups, and dynamic segments. [App routes](../../../src/app)

## Verification

The guidance was checked against the linked native source. `bun run check` passed with Bun 1.4.2 using the primary checkout’s installed dependencies. [Local check spec](2026-12-06-unify-local-checks.md)
