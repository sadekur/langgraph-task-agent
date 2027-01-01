# Decisions

## Step 1

- **A web page from the start, not a terminal app.** Other people should be able to open it. The agent itself (`src/agent/`) doesn't know about the page.
- **The map is read from the compiled graph** (`getGraphAsync()`), not drawn by hand, so it can't show something the code doesn't do. Only the names and descriptions are written by hand; a test fails if a node has none.
- **The graph is written with `StateGraph`, not LangChain's ready-made `createAgent`.** The point is to see each step.
- **`@langchain/google`, not `@langchain/google-genai`.** LangChain's docs recommend it for new projects.
- **`gemini-3.5-flash-lite`**: fast, and on the free tier. One retry instead of LangChain's default, because someone is waiting and every try uses the free quota.
- **The model is passed into `buildGraph()`.** Tests pass a fake one, so they're free, fast and give the same result each time.
- **The browser sends the conversation each time.** The server keeps nothing until step 4 adds memory. The client could therefore invent earlier replies, which is harmless while the agent has no tools or data.
- **The answer is a stream of JSON lines**, because the page needs two things at once: the text, and which node is running.
- **Errors are short on the page and complete in the server log**, so nothing internal reaches visitors.
- **Plain text answers.** No Markdown library yet; the model is told to use short paragraphs and "-" lists.
- **Port 3200**, so it can run next to other projects on 3000.
