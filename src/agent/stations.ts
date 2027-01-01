import { END, START } from "@langchain/langgraph";
import type { Station } from "@/lib/chat-protocol";
import { buildGraph } from "./graph";

const LABELS: Record<string, Omit<Station, "id">> = {
  [START]: { name: "Start", does: "Your message enters the graph" },
  assistant: { name: "Assistant", does: "Gemini reads the chat and writes a reply" },
  [END]: { name: "End", does: "The reply is complete" },
};

/** The stops on the page's map, read from the compiled graph so the map can't drift from the code. */
export async function getStations(): Promise<Station[]> {
  const graph = await buildGraph(() => {
    throw new Error("The map never runs the model");
  }).getGraphAsync();

  const stations: Station[] = [];
  let next: string | undefined = START;
  while (next && !stations.some((station) => station.id === next)) {
    const id: string = next;
    stations.push({ id, ...(LABELS[id] ?? { name: id, does: "" }) });
    next = graph.edges.find((edge) => edge.source === id)?.target;
  }
  return stations;
}
