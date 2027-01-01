# Progress

## Done

### Step 1: chat with Gemini (2027-01-01)

- `src/agent/graph.ts`: a graph with one node, `START → assistant → END`
- `POST /api/chat` streams the reply and the progress of each node
- The page: chat, Stop, Try again, New chat, example questions, and the map. Works on phones and in dark mode
- 11 tests

Checked in the browser with a stand-in for Gemini's server: a full reply, a used-up limit, and Stop.

- [ ] Pending: one question to the real Gemini, once `GOOGLE_API_KEY` is in `.env.local`

## Next

**Step 2: tools.** The agent reads a list of made-up tasks, and the map gets its first branch and loop.

## Known limits

- The conversation lives in the browser tab. Reloading the page clears it, until step 4.
- There is no limit per visitor yet. Don't put it online before step 8.
