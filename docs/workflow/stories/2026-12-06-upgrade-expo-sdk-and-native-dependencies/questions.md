# Open Questions

- [ ] **Can the framework upgrade raise the minimum supported iOS version to 16.4?**
  - **Why it matters.** Expo SDK 56 and later require iOS 16.4. SDK 54 supports iOS 15.1, and DYELry currently includes an iOS build.
  - **Proposal for discussion.** Adopt iOS 16.4 as the minimum if older iOS devices are outside the intended support range. If those devices must remain supported, choose the last eligible SDK that supports them and document the endpoint.
