# Planning

## Goal

Learn LangGraph by building a task assistant with it, and compare it with the handwritten agent loop in [FlowSync](https://github.com/sadekur/flowSync). The result should be a live project that anyone can open and understand.

## Steps

Each step works on its own, is tested and documented, and is reviewed before the next one starts.

| Step | What is built | What it teaches |
|---|---|---|
| 1 | Chat with Gemini, and the page with the map | State, nodes, edges, streaming |
| 2 | Tools that read a list of made-up tasks | The agent loop, conditional edges |
| 3 | Answers from longer documents, with their source (RAG, Qdrant) | Chunking, embeddings, vector search |
| 4 | Memory that survives a restart (PostgreSQL) | Checkpointers, threads |
| 5 | The agent proposes a change, and a person approves it | Interrupts: pause and continue |
| 6 | Two agents: one plans, one checks | Multi-agent graphs |
| 7 | An evaluation set for the real model | Measuring AI quality |
| 8 | Live on Vercel, with a question limit per visitor | Deployment, protecting a free quota |

## Not in this project

- **Fine-tuning.** The agent needs facts that can change, which RAG provides. Fine-tuning changes how a model behaves, not what it can look up.
- **Accounts and real data.** All tasks and documents are made up.
- **Other agent frameworks.** They overlap with LangGraph.
