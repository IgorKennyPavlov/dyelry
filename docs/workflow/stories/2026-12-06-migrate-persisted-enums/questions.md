# Open Questions

- [ ] **What serialized format should version 1 write, and must an older app be able to read new exports?**
  - **Why it matters.** A representation change affects backups and rollback. Display labels can change independently of stored values.
  - **Proposal for discussion.** Use stable, locale-independent string IDs derived from explicit `as const` catalogs. Keep version 0 reads and imports in the new app, and write version 1 exports. Supporting a previous app would require a legacy export path or a separate rollback decision.

- [ ] **What should happen when a legacy file contains an unknown enum value or conflicting keys?**
  - **Why it matters.** Silently defaulting or dropping an entry can change a workout. Rejecting the whole file may require a recovery path for the rest of its records.
  - **Proposal for discussion.** Keep the original file, report which import or store could not be migrated, and reject the conversion before writing. Add recovery handling separately if real legacy files show a need.
