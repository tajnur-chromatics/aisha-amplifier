import { z } from "zod";
import { TicketCategory, TicketPriority } from "../types";

/**
 * Zod schema for ticket form validation
 */
export const ticketFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(200, "Title must be less than 200 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be less than 2000 characters"),
  priority: z.nativeEnum(TicketPriority, {
    errorMap: () => ({ message: "Please select a priority" }),
  }),
  category: z.nativeEnum(TicketCategory, {
    errorMap: () => ({ message: "Please select a category" }),
  }),
});

export type TicketFormValues = z.infer<typeof ticketFormSchema>;
