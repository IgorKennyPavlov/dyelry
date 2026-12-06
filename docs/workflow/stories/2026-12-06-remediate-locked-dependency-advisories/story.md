# Remediate locked dependency advisories

Status: Story

## User Value

Remove reachable advisories through the narrowest dependency changes and document the remaining upgrade work.

## Context

The December audit flagged 31 package names across the locked graph. Some fixes have eligible releases in existing parent ranges. Others depend on release age or a newer parent.

## Scope

- Trace advisory hits to their direct parents and map each affected locked version to an eligible fix.
- Update within supported ranges first. Assign remaining advisories to the owning framework or toolchain upgrade when a compatible fix is unavailable.

## Constraints and Acceptance Direction

- The before-and-after audit identifies the advisories cleared by the lockfile change and the package, parent, and blocker for each remaining high or critical finding.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
