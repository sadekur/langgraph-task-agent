import { ChatGoogle } from "@langchain/google";

/** On Gemini's free tier, and fast. */
const MODEL = "gemini-3.5-flash-lite";

/** Reads GOOGLE_API_KEY from the environment. */
export function createModel() {
  // One retry, not the default six: someone is waiting, and each try uses the free quota.
  return new ChatGoogle({ model: MODEL, maxRetries: 1 });
}
