# CLAUDE.md

@AGENTS.md

A learning project: a task assistant built with LangGraph, one step at a time. Read `docs/PLANNING.md` (the steps), `docs/PROGRESS.md` (where it is) and `docs/DECISIONS.md` (why).

- Do one step at a time, and stop for review after each. "start" or "next" means the step under "Next" in `docs/PROGRESS.md`.
- After each step: update the README, `docs/PROGRESS.md`, `docs/DECISIONS.md` and, if it changed, `docs/API.md`. Then explain simply how to use it and how it compares with FlowSync's handwritten loop.
- `src/agent/` must not import from `src/app/` or `src/components/`.
- A new node needs a name and description in `src/agent/stations.ts`.
- Tests never call the real Gemini: pass a fake model to `buildGraph()`.
- Before finishing: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and a look in the browser (port 3200).
- The repository is public, and changes may be committed automatically. Keys go in `.env.local` only. Use made-up data and names.
