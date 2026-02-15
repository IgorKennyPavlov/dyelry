import { FieldComponent } from "@tanstack/react-form";

// TanStack Form's FieldComponent has 12 invariant generic params.
// For wrapper components accepting any form shape, `any` is unavoidable
// due to invariance constraints. Centralized here as the single source.

export type FormWithField = {
  Field: FieldComponent<
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any,
    any
  >;
};
