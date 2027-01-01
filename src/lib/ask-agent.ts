import type { ChatEvent, ChatMessage } from "./chat-protocol";

/** Sends the chat and calls `onEvent` for each line of the answer. Throws with a message fit for the page. */
export async function askAgent(messages: ChatMessage[], signal: AbortSignal, onEvent: (event: ChatEvent) => void) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!response.ok || !response.body) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? "The agent couldn't be reached. Try again.");
  }

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  let ended = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    const lines = (rest + value).split("\n");
    // The last piece may be half a line.
    rest = lines.pop() ?? "";
    for (const line of lines) {
      const event = JSON.parse(line) as ChatEvent;
      if (event.type === "error") throw new Error(event.message);
      if (event.type === "end") ended = true;
      onEvent(event);
    }
  }
  if (!ended) throw new Error("The connection was lost before the answer was complete. Try again.");
}
