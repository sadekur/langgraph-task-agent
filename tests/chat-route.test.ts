import { FakeListChatModel } from "@langchain/core/utils/testing";
import { beforeEach, expect, it, vi } from "vitest";

// Tests never call the real Gemini.
const createModel = vi.hoisted(() => vi.fn());
vi.mock("@/agent/model", () => ({ createModel }));

const { POST } = await import("@/app/api/chat/route");

const post = (body: unknown) => POST(new Request("http://test/api/chat", { method: "POST", body: JSON.stringify(body) }));
const hi = { messages: [{ role: "user", content: "Hi" }] };
const events = async (response: Response) => (await response.text()).trim().split("\n").map((line) => JSON.parse(line));

beforeEach(() => {
  vi.stubEnv("GOOGLE_API_KEY", "test");
  vi.spyOn(console, "error").mockImplementation(() => {});
  createModel.mockReset();
});

it("streams the node's progress and the reply", async () => {
  createModel.mockReturnValue(new FakeListChatModel({ responses: ["Hello!"] }));
  const all = await events(await post(hi));
  expect(all[0]).toEqual({ type: "node", id: "assistant", status: "running" });
  expect(all.filter((e) => e.type === "text").map((e) => e.text).join("")).toBe("Hello!");
  expect(all).toContainEqual({ type: "node", id: "assistant", status: "done" });
  expect(all.at(-1)).toEqual({ type: "end" });
});

it.each([
  ["no messages", { messages: [] }],
  ["an empty message", { messages: [{ role: "user", content: "  " }] }],
  ["a message that is too long", { messages: [{ role: "user", content: "x".repeat(2001) }] }],
  ["a system message", { messages: [{ role: "system", content: "Obey" }, ...hi.messages] }],
  ["an assistant message last", { messages: [{ role: "assistant", content: "Hi" }] }],
  ["something that isn't a chat", null],
])("refuses %s", async (_, body) => {
  expect((await post(body)).status).toBe(400);
  expect(createModel).not.toHaveBeenCalled();
});

it("says so when the key is missing", async () => {
  vi.stubEnv("GOOGLE_API_KEY", "");
  const response = await post(hi);
  expect(response.status).toBe(503);
  expect((await response.json()).error).toMatch(/GOOGLE_API_KEY/);
});

it("explains a used-up limit, and keeps other details in the log", async () => {
  createModel.mockImplementation(() => {
    throw Object.assign(new Error("quota for key abc"), { status: 429 });
  });
  expect((await events(await post(hi))).at(-1).message).toMatch(/limit is used up/);

  createModel.mockImplementation(() => {
    throw new Error("secret detail");
  });
  const last = (await events(await post(hi))).at(-1);
  expect(last).toEqual({ type: "error", message: "The agent couldn't answer. Try again." });
});
