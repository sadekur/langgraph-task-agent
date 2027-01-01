import { SystemMessage } from "@langchain/core/messages";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { END, type GraphNode, MessagesValue, START, StateGraph, StateSchema } from "@langchain/langgraph";

const SYSTEM_PROMPT = `You are Task Agent, an assistant that helps people think through their work: planning, breaking work into steps, and writing clear tasks.

- You can't see any tasks, files or calendars yet, and you can't save anything. If asked to, say so, and offer what you can do in this chat.
- Answer in the user's language, in a few short sentences or a short "-" list.
- Plain text only: no Markdown headings, bold or tables.`;

/** What travels through the graph. `MessagesValue` adds new messages to the list instead of replacing it. */
const State = new StateSchema({
  messages: MessagesValue,
});

/**
 * Step 1: one node that asks the model.
 *
 *   START → assistant → END
 *
 * `getModel` is called only when the node runs, so the graph can be drawn
 * without an API key, and tests can pass a fake model.
 */
export function buildGraph(getModel: () => BaseChatModel) {
  const assistant: GraphNode<typeof State> = async (state, config) => {
    const reply = await getModel().invoke([new SystemMessage(SYSTEM_PROMPT), ...state.messages], config);
    return { messages: [reply] };
  };

  return new StateGraph(State)
    .addNode("assistant", assistant)
    .addEdge(START, "assistant")
    .addEdge("assistant", END)
    .compile();
}
