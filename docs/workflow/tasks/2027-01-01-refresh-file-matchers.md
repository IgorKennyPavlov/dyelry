# Refresh build and lint file matchers

Recheck [minimatch 11.0.25](https://registry.npmjs.org/minimatch) from January 1, 2027 at 21:30 UTC. The [first update](../specs/2027-01-01-update-expo-sdk-58.md) left the [11.x advisory](https://github.com/advisories/GHSA-p9q2-3w37-w9wr) open. Older major versions have separate findings.

- Refresh compatible 11.x callers first. Keep 9.x and 10.x on their supported lines until the Expo, glob and oclif parents or backports allow a fix.
- Compare the actual dependency paths and full and production audits. A trial of glob 13.0.7 left older copies affected and added [another advisory](https://github.com/advisories/GHSA-qxr8-q827-836c).
- Check positive, negated, brace, dotfile and nested path patterns through the callers. Verify the linted source list and Expo fingerprint inputs. Run the [dependency checks](../README.md#dependency-updates).

Accept an update when it removes findings, preserves file selection and introduces no new advisories. Record remaining parent constraints separately.
