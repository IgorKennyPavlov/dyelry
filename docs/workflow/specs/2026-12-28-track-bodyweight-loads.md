# Track bodyweight loads

## Workout file version 3

[Local files and backups](../../../src/store/workout-json.ts) retain the versioned collection envelope. Only version 3 is supported. The decoder validates measurements and retains single weights in Sessions. [Portable backups](2026-12-28-back-up-profile-preferences.md) carry the same version 3 collections. [Templates](2026-12-28-plan-bodyweight-sets.md) use structural sets. The profile index has its own version.

A measured set has either a single `weight` or a [bodyLoad](../../../src/shared/body-load.ts). A bodyLoad holds positive finite body kg and a kind of `only`, `weighted` or `assisted`. Only the latter two carry a positive finite amount. Reject conflicting fields, unknown kinds and bodyLoad on planned positions or Templates. Empty sets may await details.

## Calculation

Multiply body kg by the current percentage for this exact exercise and profile, then add resistance or subtract assistance in full. Apply muscle shares afterwards. Store only the inputs. For 80 kg at 65%, the result is 52 kg, 62 kg with 10 kg added, or 42 kg with 10 kg assistance. Round for display. Without matching settings the inputs survive and the result is unavailable. A set recorded with a single `weight` already contains the load in kg. Changing the bodyweight percentage leaves that load unchanged.

## Verification

[Calculation tests](../../../tests/unit/shared/body-load.test.ts) cover fractional rates, conflicting inputs, zero and negative results. [Storage tests](../../../tests/integration/workout-migration.test.ts) cover version rejection, backup restore and recovery. Android checks a version 3 assisted measurement across restart.

On a separate disposable Fold7 emulator, an ARM64 Training build at [`acd184c`](https://github.com/IgorKennyPavlov/dyelry/commit/6417519a2a28c4516c8a7cfbb076e1fc3c061dc2 "Same files at 6417519a2a") upgraded the earlier signed APK in place. The synthetic profile and version 1 import survived. Canceling a replacement preserved the existing workout across restart. Android's document picker accepted version 3 Sessions and Exercise Data. Both exported collections matched the original JSON values after restart. A permission-free test receiver read each shared file. The input files remained byte-identical. This check used no personal workouts or physical device.
