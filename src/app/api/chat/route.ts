import { buildGraph } from "@/agent/graph";
import { createModel } from "@/agent/model";
import { type ChatEvent, chatRequestSchema } from "@/lib/chat-protocol";

/** For the whole run: someone is watching the page. */
const RUN_TIMEOUT_MS = 30_000;

const graph = buildGraph(createModel);

export async function POST(request: Request) {
  const body = chatRequestSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: body.error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
  }
  if (!process.env.GOOGLE_API_KEY) {
    return Response.json({ error: "The agent has no Gemini key yet. Add GOOGLE_API_KEY to .env.local and restart." }, { status: 503 });
  }

  // Stops the model when the person presses Stop, closes the page, or waits too long.
  const closed = new AbortController();
  const timeout = AbortSignal.timeout(RUN_TIMEOUT_MS);
  const signal = AbortSignal.any([request.signal, closed.signal, timeout]);
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        // "tasks" tells when each node starts and ends; "messages" gives the reply piece by piece.
        const run = await graph.stream({ messages: body.data.messages }, { streamMode: ["tasks", "messages"], signal });
        for await (const [mode, data] of run) {
          if (mode === "tasks") {
            send({ type: "node", id: data.name, status: "result" in data ? "done" : "running" });
          } else if (data[0].text) {
            send({ type: "text", text: data[0].text });
          }
        }
        send({ type: "end" });
      } catch (error) {
        if (request.signal.aborted || closed.signal.aborted) return;
        // The details are for the server log, not the visitor.
        console.error("agent run failed", error);
        send({ type: "error", message: explain(error, timeout.aborted) });
      } finally {
        if (!closed.signal.aborted) controller.close();
      }
    },
    cancel() {
      closed.abort();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function explain(error: unknown, timedOut: boolean): string {
  if (timedOut) return "That took too long. Try again.";
  const { status, statusCode } = (error ?? {}) as { status?: number; statusCode?: number };
  if ((status ?? statusCode) === 429) return "The free Gemini limit is used up for now. Wait a minute, then try again.";
  return "The agent couldn't answer. Try again.";
}
