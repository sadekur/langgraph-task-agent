import * as z from "zod";

// What the page and POST /api/chat say to each other. See docs/API.md.

export const MAX_MESSAGE_LENGTH = 2000;
export const MAX_MESSAGES = 20;

const message = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH) }),
  // Longer: the model wrote it, so the person can't shorten it.
  z.object({ role: z.literal("assistant"), content: z.string().min(1).max(20_000) }),
]);

export const chatRequestSchema = z.object({
  messages: z
    .array(message)
    .min(1)
    .max(MAX_MESSAGES)
    .refine((list) => list.at(-1)?.role === "user", "The last message must be from the user"),
});

export type ChatMessage = z.infer<typeof message>;

/** One line of the response, as JSON. */
export type ChatEvent =
  | { type: "node"; id: string; status: "running" | "done" }
  | { type: "text"; text: string }
  | { type: "error"; message: string }
  | { type: "end" };

/** A stop on the map: one node of the graph. */
export interface Station {
  id: string;
  name: string;
  does: string;
}
