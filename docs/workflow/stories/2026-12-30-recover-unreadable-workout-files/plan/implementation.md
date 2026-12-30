# Implementation plan

1. After the general ImpEx work, reproduce load and export failures with a synthetic Sessions file containing an empty side value. Cover all four profile files, including invalid weekly targets in `preferences.json`. Keep app-wide settings out of the recovery actions.
2. Capture the profile UUID, collection and failing file at the point of failure. Recheck that the source is still the same committed file in that profile's directory before copying it. Bypass any loader that can modify files. Share only on explicit request and clean up the temporary copy after use.
3. Verify byte equality for malformed JSON, unsupported versions and invalid fields. Cover absent, previous and pending files, failed reads, cancellation, profile changes, deletion and interrupted writes. Check that the source and unrelated data remain unchanged. Old name-based files must never appear as recovery candidates.
4. Run the [shared PR checks](../../../README.md#profile-storage-and-impex). On the Fold7 test "Save original file" from both load and Export errors, including multiple failed collections, Cancel, Retry and the local share flow. Check that recovery controls stay hidden on success. Verify a restart preserves the source and that regular import still rejects the malformed file.

[Story](../README.md)
