import { z } from "zod";

import {
  DEFAULT_RESUME_TEMPLATE,
  DEFAULT_RESUME_TITLE,
  RESUME_TEMPLATE_KEYS,
} from "@/lib/resumes/constants";

const titleSchema = z
  .string()
  .trim()
  .min(1, "Resume title is required.")
  .max(160, "Resume title must be 160 characters or fewer.");

export const resumeIdSchema = z.uuid();

export const createResumeSchema = z.object({
  title: titleSchema.default(DEFAULT_RESUME_TITLE),
  templateKey: z.enum(RESUME_TEMPLATE_KEYS).default(DEFAULT_RESUME_TEMPLATE),
});

export const updateResumeSchema = z
  .object({
    title: titleSchema.optional(),
    templateKey: z.enum(RESUME_TEMPLATE_KEYS).optional(),
  })
  .refine((value) => value.title !== undefined || value.templateKey !== undefined, {
    message: "At least one field must be provided.",
  });

export const duplicateResumeSchema = z.object({
  title: titleSchema.optional(),
});

export const listResumesQuerySchema = z.object({
  status: z.enum(["active", "deleted"]).default("active"),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type CreateResumeInput = z.infer<typeof createResumeSchema>;
export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
export type DuplicateResumeInput = z.infer<typeof duplicateResumeSchema>;
