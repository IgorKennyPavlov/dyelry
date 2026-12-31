# Validate shareable programs

The [file reader](../../../src/shared/programs/format.ts) checks field types, tracking compatibility and indexes. [Local conversion](../../../src/shared/programs/program.ts) assigns occurrence IDs. Public export serializes sequence positions by number. Invalid files cannot create a partial plan.

See the [full behavior](2026-12-28-share-training-programs.md#public-program-format) and the [combined review](../README.md#one-review-for-all-nine-stories).

## Verification

[Program tests](../../../tests/unit/shared/programs.test.ts) cover both [sample files](../../programs/v1/README.md), round trips and rejected inputs.
