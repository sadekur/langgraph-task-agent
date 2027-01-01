import { FakeListChatModel } from "@langchain/core/utils/testing";
import { expect, it } from "vitest";
import { buildGraph } from "@/agent/graph";
import { getStations } from "@/agent/stations";

it("adds the model's reply to the conversation", async () => {
  const graph = buildGraph(() => new FakeListChatModel({ responses: ["Hello, Nadia!"] }));
  const result = await graph.invoke({ messages: [{ role: "user", content: "Hi, I'm Nadia" }] });
  expect(result.messages.map((m) => [m.type, m.text])).toEqual([
    ["human", "Hi, I'm Nadia"],
    ["ai", "Hello, Nadia!"],
  ]);
});

it("draws the map from the graph, with a name for every stop", async () => {
  const stations = await getStations();
  expect(stations.map((s) => s.name)).toEqual(["Start", "Assistant", "End"]);
  expect(stations.every((s) => s.does)).toBe(true);
});
