# Refresh NativeWind 4 and Tailwind 3

Status: Story

## User Value

Pick up CSS interop and build fixes while keeping DYELry’s current styling integration.

## Context

The audit found NativeWind `4.2.7` and Tailwind `3.4.19` on the current integration lines. NativeWind 4 keeps its Tailwind 3 Babel and Metro setup.

## Scope

- Update NativeWind within v4 and Tailwind within v3. Check the resulting PostCSS and CSS interop resolutions.

## Constraints and Acceptance Direction

- Light and dark styling, forms, navigation, and safe-area layout match the current intended behavior. Android Metro bundles successfully.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
