# Remediate locked dependency advisories

## Implementation Notes

- Start with `shell-quote` through React DevTools and other compatible fixes such as PostCSS. Recheck `cross-spawn` publication dates and verify parent ranges. Expo CLI on SDK 54 requires `tar` 7.x, so use eligible mitigations in that line and track what remains in the SDK upgrade.
- Avoid a blanket audit fix or major override. Compare the resolved graph and scope changes to the identified parents. [Critical shell-quote advisory](https://github.com/advisories/GHSA-w7jw-789q-3m8p) · [Cross-spawn advisory](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) · [Tar advisory](https://github.com/advisories/GHSA-7c32-79xj-j3jp)

## Validation

- Run a frozen install and `bun audit --json` before and after. Rebuild the Android bundle and run lint and formatting checks to exercise build-tool updates.
- Follow the [common dependency checks](../../../README.md#dependency-updates).
