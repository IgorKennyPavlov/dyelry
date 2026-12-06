# Open Questions

- [ ] **Can DYELry require Node 22 or newer for its build environments?**
  - **Why it matters.** The modern translation pair declares Node 22+. The EAS profiles currently have no project Node pin.
  - **Proposal for discussion.** Confirm the local and EAS build environment and use Node 22+ if it is supported. If the existing baseline must remain, verify a patched i18next 26.x version with the installed adapter.
