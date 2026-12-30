# Update Zustand and Immer

DYELry pins Zustand `5.1.0` and Immer `11.2.15`. The December 28 Immer update preserved the serialized profile index across creation, selection, deletion and reload. A simulated write failure left the published state unchanged. [Manifest](../../../package.json) [Lockfile](../../../bun.lock) [Release-age policy](../../../bunfig.toml) [Zustand registry](https://registry.npmjs.org/zustand/5.1.0) [Immer registry](https://registry.npmjs.org/immer/11.2.10)

## Storage behavior

Zustand's `create` backs the stores. DYELry hydrates and retries through its own synchronous Expo file adapter. Zustand's awaitable rehydration applies to its `persist` middleware. The store actions use Immer's `produce` with plain objects and arrays whose persisted fields are enumerable. They work with Immer 11's revised finalization and default loose iteration. The file layout, workout versions, migration, and profile routing follow the existing contracts. [Store factory](../../../src/store/create-workout-store.ts) [Hydration hook](../../../src/shared/hooks/use-hydrated.ts) [Zustand 5.1.0 notes](https://github.com/pmndrs/zustand/releases/tag/v5.1.0) [Immer 11 notes](https://github.com/immerjs/immer/releases/tag/v11.0.0) [Persistent storage](2026-12-06-move-workout-data-to-documents.md) [Workout format](2026-12-07-track-tension-time.md#workout-file-version-2)

## Verification

| Configuration | Zustand | Immer | Frozen install, `bun run check`, and all 89 Bun tests |
| --- | --- | --- | --- |
| Baseline | `5.0.11` | `10.2.0` | Passed |
| Zustand only | `5.1.0` | `10.2.0` | Passed |
| Immer only | `5.0.11` | `11.2.10` | Passed |
| Combined | `5.1.0` | `11.2.10` | Passed |

- The Android API 36 harness called the application store actions for profile switching and for session, template, and Exercise Data creation, edits, deletion, and repeated saves. It exercised a malformed-file retry, version 1 hydration, and version 0 relocation and migration. In Expo Go `54.0.6`, each single-library update matched 30 baseline file snapshots byte for byte across initial hydration, saved state, and cold restart.
- A disposable standalone APK with both pins mounted the real ImpEx controls. Android's system picker imported a synthetic version 0 session backup, and the imported version 1 data survived cold restart. Android's share sheet delivered all three exports and the re-exported session backup to a local receiver. All four SHA-256 hashes matched the document files.
- The combined run matched all 50 baseline file snapshots byte for byte. CRUD changed only the active profile's three workout files, and import changed only that profile's session file. Native verification used disposable Android data. No iOS simulator was available.
- The Android production export generated Hermes bytecode version 96 with Node.js `26.14.0`. The baseline and upgraded Bun audits reported the same 36 advisory IDs, with none assigned to either updated package. [Persistence tests](../../../tests/integration/workout-migration.test.ts) [ImpEx controls](https://github.com/IgorKennyPavlov/dyelry/blob/6808dea46e521fde400602be274d0e228bee1998/src/app/impex/impex-screen.tsx)
