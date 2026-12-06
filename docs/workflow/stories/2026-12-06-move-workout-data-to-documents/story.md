# Move workout data to persistent storage

Status: Story

## User Value

Users keep their saved sessions, templates, exercise data, and profiles when the device clears the app cache or they upgrade DYELry.

## Context

The [file storage adapter](../../../../src/store/persistent-store/file-system.ts) keeps the authoritative JSON stores under `Paths.cache` and initializes an empty file when a store is missing. Android and iOS can reclaim cache space. Expo File System provides `Paths.document` for persistent app files. [Expo File System paths](https://docs.expo.dev/versions/latest/sdk/filesystem/#paths)

## Goal

Store DYELry’s data in a dedicated folder under `Paths.document` and safely relocate existing cache-backed files during the upgrade.

## Scope

- Relocate the user index, sessions, templates, and exercise data. Preserve both default and per-profile store keys, including profiles that are inactive during the upgrade.
- Read, write, import, export, and delete data using the persistent location. Use cache storage for temporary import copies and disposable data.
- Handle relocation independently of the JSON format version so it works with the separate workout-format migration.

## Constraints and Acceptance Direction

- An existing document file is authoritative. For a cache-only store, validate and copy the original before publishing a document file or creating an empty store.
- A corrupt legacy file or interrupted copy produces a visible, retryable failure and preserves the original. Repeat launches and profile switches neither overwrite newer records nor create duplicates.
- Confirmed profile deletion removes that profile’s data from both storage locations during the transition.
- An upgrade preserves saved records and profile selection. After relocation, clearing the cache leaves the saved data accessible. Fresh installs start with empty stores, and backup import and export still work.

## Story Documents

- [Questions](questions.md)
- [Implementation plan](plan/implementation.md)
