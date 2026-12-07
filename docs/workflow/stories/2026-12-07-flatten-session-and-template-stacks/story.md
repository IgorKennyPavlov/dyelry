# Flatten the Session and Template stacks

Status: Story

## User Value

Sessions and Templates each have one predictable stack for the flow from list to workout, exercise, and set.

## Context

Each workout tab currently adds a stack for the tab, the selected workout, and the selected exercise. The inner layouts repeat header options. An in-memory route comparison found that removing the four inner layouts preserved all 18 current route matches and their parameters. [Session routes](../../../../src/app/%28tabs%29/session) · [Template routes](../../../../src/app/%28tabs%29/template)

## Scope

- Preserve the verified Back and Save behavior as each workout tab moves to one stack. Remove the two inner stack layouts per workout tab. [Back navigation](../../specs/2026-12-07-make-back-navigation-predictable.md) · [Workout write outcomes](../../specs/2026-12-07-navigate-after-successful-workout-writes.md)
- Keep the route directories, public paths, parameter names, and separate Session and Template histories. Apply each moved screen’s header options in its owning stack.

## Acceptance Direction

- The typed routes and deep links resolve to the same screens with the same parameters. The two workout tabs still restore their own active screens when switching between them.
- The agreed Back, Save, Delete, and cross-tab copy behavior works on Android. The blue tab header, white screen header, and timer controls render at their expected positions.

## Story Documents

- [Implementation plan](plan/implementation.md)
