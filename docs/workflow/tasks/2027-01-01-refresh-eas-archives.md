# Recheck EAS archive handling

Recheck [tar 8.2.2](https://registry.npmjs.org/tar) from January 3, 2027 at 01:00 UTC. The [January 1 review](../specs/2027-01-01-review-expo-dependencies.md) found that 8.2.1 exchanged one finding for another.

- Check for an EAS release that handles the archive API directly. Otherwise verify the scoped override and the [existing EAS patch](../../../patches/eas-cli@27.11.0.patch) together.
- Use local fixtures to extract a streamed project template, restore dotfiles and list an archive with fingerprint and plist metadata. Verify a truncated stream fails and the command terminates.
- Run the [dependency checks](../README.md#dependency-updates) including both audits. Accept a change when the current [tar finding](https://github.com/advisories/GHSA-q375-c72j-q2hj) clears without a replacement and the fixtures pass.
