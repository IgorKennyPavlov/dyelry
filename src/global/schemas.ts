import { z } from "zod";

export const sessionFormSchema = z.object({
  title: z.string(),
  comment: z.string(),
});

export const exerciseFormSchema = z.object({
  title: z.string().min(1),
  comment: z.string(),
});

export const setFormSchema = z.object({
  weight: z.string().min(1),
  reps: z.string().min(1),
  feels: z.number(),
  comment: z.string(),
  side: z.number().optional(),
});

export const exerciseDataFormSchema = z.object({
  unilateral: z.boolean().optional(),
  bodyWeightRate: z.string(),
  loadingDistribution: z
    .array(
      z.object({
        key: z.number(),
        value: z.string(),
      }),
    )
    .refine(
      (items) => items.every((item) => Number(item.value) <= 100),
      "100PercentOverflow",
    )
    .refine((items) => {
      const keys = items.map((item) => item.key);
      return new Set(keys).size === keys.length;
    }, "removeDuplicates"),
});

export const userFormSchema = z.object({
  newUser: z.string().min(1),
});
