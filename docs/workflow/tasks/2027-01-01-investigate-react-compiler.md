# Investigate React Compiler before enabling it

## Decision to make

Would React Compiler let us simplify manual memoization in DYELry while keeping workout entry responsive and correct? Record a recommendation and supporting evidence. Any decision to enable the compiler belongs in a separate change.

## Starting point

On January 1, the resolved [Expo config](../../../app.json) left React Compiler off. A local Babel experiment used the [project presets](../../../babel.config.ts) on a copy of [useMovementNames](../../../src/app/use-movement-names.ts) with its manual cache removed. Only the compiler-enabled transform cached the list using Sessions, Templates, Programs and Movement definitions. That single transform leaves app-wide coverage and runtime costs open.

## Investigation

1. Confirm what the installed Expo SDK and Metro actually compile in release builds. Check compatibility with NativeWind, Zustand, TanStack Form and our [Hooks lint configuration](../../../eslint.config.ts). Identify skipped components and the reasons.
2. Compare matching Android builds with the compiler off and on using the same synthetic history. Keep existing memoization for the first comparison. In an isolated experiment, remove selected caches where the output suggests equivalent behavior.
3. Measure repeated runs for cold startup, typing into Movement autocomplete, switching Progress ranges and editing a set. Record render counts, input latency, bundle size and build time. Check that changes to each of the four Movement sources invalidate the list and unrelated renders avoid rescanning history.
4. Run the local checks, Bun tests and relevant [Fold7 scenarios](../../../README.md#android-checks) at both widths. Check for stale form values, store updates, navigation callbacks and duplicate timer effects.

## Deliverable

Compare the builds, document any regressions and list which manual caches could be removed safely. Recommend enabling, deferring or declining the change and explain why. Leave the current compiler setting and manual caches intact until the investigation is reviewed.

[Development workflow](../README.md)
