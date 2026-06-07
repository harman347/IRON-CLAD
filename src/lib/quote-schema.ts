import { z } from "zod";

import { site } from "@/config/site";

const serviceNames = site.services.map((s) => s.name);

/**
 * Quote request schema. Shared by the client form and the API route so
 * validation rules never drift between them.
 */
export const quoteSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "That name is too long."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number.")
    .max(25, "That phone number is too long.")
    .regex(/^[0-9+()\-.\s]+$/, "Use only digits and phone symbols."),
  email: z.string().trim().email("Please enter a valid email address."),
  address: z
    .string()
    .trim()
    .min(5, "Please enter your street address.")
    .max(160, "That address is too long."),
  service: z
    .string()
    .trim()
    .refine((v) => serviceNames.includes(v), "Please choose a service."),
  message: z
    .string()
    .trim()
    .max(1000, "Please keep your message under 1000 characters.")
    .optional()
    .or(z.literal("")),
  /** Honeypot — must stay empty. Bots tend to fill every field. */
  company: z.string().max(0, "Bot detected.").optional().or(z.literal("")),
});

export type QuoteInput = z.infer<typeof quoteSchema>;

export const serviceOptions = serviceNames;
