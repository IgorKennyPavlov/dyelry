# Recheck node-forge in Expo and EAS

Recheck [node-forge 1.5.0](https://registry.npmjs.org/node-forge) from January 3, 2027 at 18:30 UTC. It accounts for 13 of the 15 remaining high findings in the [January 1 audit](../specs/2027-01-01-update-expo-sdk-58.md). A trial of 1.4.5 alongside the EAS pin added [a high finding](https://github.com/advisories/GHSA-54mv-5qqw-jjmg).

1. Check release ages again. Resolve the compatible Expo CLI, certificate, PKCS12 and jks-js paths first. Check EAS CLI separately because it pins 1.4.3. Prefer a compatible parent release.
2. Compare full and production audits by advisory and installed version. Check each consumer's resolved version. A finding can remain visible through a second copy.
3. Use disposable local credentials for certificate generation, parsing, signing and verification. Check malformed inputs fail cleanly. Keep real keys and hosted builds out of the test.
4. Run the [dependency checks](../README.md#dependency-updates). Record the findings resolved and any blocked pins. Require passing credential tests and no new findings before adopting a change.
