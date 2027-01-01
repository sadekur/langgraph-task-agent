# LangGraph Task Agent

An AI task assistant built **one step at a time** with LangGraph, LangChain and Google Gemini. The page shows the agent's real graph as a transit map: each station is a step of the graph, and it lights up while it runs.

![The chat page, with the agent's graph drawn as a transit line](docs/images/home.png)

## Where it is now

**Step 1 of 8 is done:** a chat with Gemini that runs through a LangGraph graph. Tools, document search and memory come next: see [PROGRESS](docs/PROGRESS.md).

```
START → assistant → END
```

## Technology

| | Used for | Since |
|---|---|---|
| **LangGraph** | The agent's steps and their order | Step 1 |
| **LangChain** | The connection to Gemini, and message types | Step 1 |
| **Google Gemini** | Understanding and writing | Step 1 |
| **Next.js, React, TypeScript, Tailwind CSS** | The page and its API | Step 1 |
| **Qdrant** | Vector database for document search (RAG) | Planned, step 3 |
| **PostgreSQL** | Memory and tasks | Planned, step 4 |

## Run it

You need Node.js 22 or newer and a free [Gemini API key](https://aistudio.google.com/app/apikey).

```bash
npm install
cp .env.example .env.local   # then put your key in .env.local
npm run dev                  # http://localhost:3200
```

| Command | What it does |
|---|---|
| `npm test` | Runs the tests. They use a fake model, so they need no key |
| `npm run typecheck` | Checks the types |
| `npm run lint` | Checks the code style |
| `npm run build` | Makes the production build |

## How the code is organised

```
src/agent/       The LangGraph agent. It knows nothing about the web page
  graph.ts         State, nodes and edges. Start reading here
  model.ts         Which Gemini model
  stations.ts      Reads the finished graph, to draw the map
src/app/         The page, and POST /api/chat
src/components/  The chat and the map
src/lib/         What the page and the API say to each other
tests/
docs/
```

## Documentation

- [PLANNING](docs/PLANNING.md): the goal and all 8 steps
- [PROGRESS](docs/PROGRESS.md): what's done and what's next
- [DECISIONS](docs/DECISIONS.md): why it's built this way
- [API](docs/API.md): the chat endpoint

## Related

[FlowSync](https://github.com/sadekur/flowSync) has an agent whose loop is written by hand, without a framework. This project builds the same ideas with LangGraph, to compare the two.
