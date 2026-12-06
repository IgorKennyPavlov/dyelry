# Open Questions

- [ ] **Should DYELry require `I` and `T` prefixes?**
  - **Why it matters.** The rule would rename 29 declarations and their references. The choice is visible across most future TypeScript work.
  - **Proposal for discussion.** If adopting prefixes, use `I` on interfaces and `T` on type aliases. If the project prefers descriptive PascalCase without prefixes, retain that practice and close this story with that decision.
