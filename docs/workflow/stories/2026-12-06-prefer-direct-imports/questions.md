# Open Questions

- [ ] **Should DYELry ban all internal source re-exports or just remove pass-through barrels?**
  - **Why it matters.** A blanket ban simplifies enforcement. It also applies to any future module that serves as an intentional public entry point.
  - **Proposal for discussion.** Start with direct internal imports where modules define a symbol. Use a focused ESLint rule if the agreed policy can be expressed simply and covers both `export *` and named re-exports.
