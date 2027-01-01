"use client";

import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { askAgent } from "@/lib/ask-agent";
import { type ChatMessage, MAX_MESSAGE_LENGTH, MAX_MESSAGES, type Station } from "@/lib/chat-protocol";
import { type Progress, RouteMap } from "./RouteMap";

const EXAMPLES = [
  "Break “launch a small website” into tasks",
  "Write a clear bug report: the login button does nothing",
  "I have 5 tasks and 2 hours. How do I choose?",
];

export function Chat({ stations }: { stations: Station[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<Record<string, Progress>>({});
  const [busy, setBusy] = useState(false);
  const run = useRef<AbortController | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages, reply, error]);

  const first = stations[0].id;
  const last = stations[stations.length - 1].id;

  async function ask(history: ChatMessage[]) {
    const controller = new AbortController();
    run.current = controller;
    setMessages(history);
    setReply("");
    setError(null);
    setBusy(true);
    setProgress({ [first]: { status: "done" } });

    let text = "";
    const startedAt: Record<string, number> = {};
    try {
      // The newest messages that fit, starting with one from the person.
      const recent = history.slice(-(MAX_MESSAGES - 1));
      await askAgent(recent.slice(recent.findIndex((m) => m.role === "user")), controller.signal, (event) => {
        if (run.current !== controller) return;
        if (event.type === "text") {
          text += event.text;
          setReply(text);
        } else if (event.type === "node") {
          const now = performance.now();
          if (event.status === "running") startedAt[event.id] = now;
          const ms = event.status === "done" ? now - startedAt[event.id] : undefined;
          setProgress((all) => ({ ...all, [event.id]: { status: event.status, ms } }));
        }
      });
      if (!text) throw new Error("The agent sent an empty answer. Try again.");
      if (run.current === controller) setProgress((all) => ({ ...all, [last]: { status: "done" } }));
    } catch (err) {
      if (run.current !== controller) return;
      setProgress({});
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
    if (run.current !== controller) return;
    // A stopped answer stays, as far as it got.
    if (text) setMessages([...history, { role: "assistant", content: text }]);
    setReply("");
    setBusy(false);
  }

  function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setDraft("");
    void ask([...messages, { role: "user", content }]);
  }

  function retry() {
    const lastQuestion = messages.findLastIndex((m) => m.role === "user");
    void ask(messages.slice(0, lastQuestion + 1));
  }

  function startOver() {
    run.current?.abort();
    run.current = null;
    setMessages([]);
    setReply("");
    setError(null);
    setProgress({});
    setBusy(false);
    input.current?.focus();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    send(draft);
  }

  function sendOnEnter(event: KeyboardEvent) {
    // isComposing: Enter also picks a word in some keyboards (Bangla, Japanese, …).
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(draft);
    }
  }

  const empty = messages.length === 0;

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 border-b border-rule bg-surface px-4 py-3 sm:px-6">
        <div>
          <h1 className="text-lg leading-tight font-bold">Task Agent</h1>
          <p className="text-sm text-muted">Built step by step with LangGraph</p>
        </div>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          {!empty && (
            <button type="button" onClick={startOver} className="cursor-pointer text-line hover:underline">
              New chat
            </button>
          )}
          <a href="https://github.com/sadekur/langgraph-task-agent" className="text-line hover:underline">
            View code
          </a>
        </nav>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row-reverse">
        <aside className="border-b border-rule bg-surface px-4 py-3 lg:w-80 lg:border-b-0 lg:border-l lg:px-6 lg:py-8">
          <h2 className="hidden text-xl font-bold lg:block">Route</h2>
          <p className="mt-1 mb-8 hidden text-sm text-muted lg:block">
            The agent&apos;s LangGraph graph. Each station is a step, and lights up while it runs.
          </p>
          <RouteMap stations={stations} progress={progress} />
        </aside>

        <main className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto px-4 sm:px-6">
            <div className="mx-auto flex min-h-full max-w-2xl flex-col gap-6 py-8">
              {empty && (
                <div className="my-auto">
                  <h2 className="text-3xl font-bold text-balance sm:text-4xl">What are you working on?</h2>
                  <p className="mt-3 max-w-prose text-muted">
                    Ask for help planning, splitting up work or writing a task. It can&apos;t read or save tasks yet: that comes in the next step.
                  </p>
                  <ul className="mt-8 divide-y divide-rule border-y border-rule">
                    {EXAMPLES.map((example) => (
                      <li key={example}>
                        <button
                          type="button"
                          onClick={() => send(example)}
                          className="w-full cursor-pointer py-3.5 text-left font-semibold text-line hover:bg-tint"
                        >
                          {example}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {messages.map((message, i) => (
                <Message key={i} {...message} />
              ))}
              {reply && <Message role="assistant" content={reply} />}
              {busy && !reply && (
                <p role="status" className="text-muted">
                  Working on it…
                </p>
              )}
              {error && (
                <div role="alert" className="border-l-4 border-alert pl-4">
                  <p>{error}</p>
                  <button type="button" onClick={retry} className="mt-1 cursor-pointer font-semibold text-line hover:underline">
                    Try again
                  </button>
                </div>
              )}
              <div ref={bottom} />
            </div>
          </div>

          <form onSubmit={submit} className="px-4 pb-4 sm:px-6">
            <div className="mx-auto max-w-2xl">
              <div className="flex items-end gap-2 rounded-lg border border-rule bg-surface p-2 focus-within:border-line">
                <textarea
                  ref={input}
                  aria-label="Message"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={sendOnEnter}
                  maxLength={MAX_MESSAGE_LENGTH}
                  rows={1}
                  placeholder="Describe a task or ask a question"
                  className="field-sizing-content max-h-40 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 outline-none placeholder:text-muted"
                />
                {busy ? (
                  <button type="button" onClick={() => run.current?.abort()} className="cursor-pointer rounded-md border border-line px-4 py-2 font-semibold text-line">
                    Stop
                  </button>
                ) : (
                  <button type="submit" disabled={!draft.trim()} className="cursor-pointer rounded-md bg-line px-4 py-2 font-semibold text-on-line disabled:cursor-default disabled:opacity-50">
                    Send
                  </button>
                )}
              </div>
              <p className="mt-2 text-sm text-muted">Messages go to Google Gemini. Don&apos;t share private information.</p>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}

function Message({ role, content }: ChatMessage) {
  const mine = role === "user";
  return (
    <div className={mine ? "max-w-[85%] self-end rounded-lg bg-tint px-4 py-2.5" : ""}>
      <span className="sr-only">{mine ? "You: " : "Agent: "}</span>
      <p className="leading-relaxed break-words whitespace-pre-wrap">{content}</p>
    </div>
  );
}
