# API

## `POST /api/chat`

Runs the agent's graph once and streams the answer.

**Body**

```json
{ "messages": [{ "role": "user", "content": "Break \"launch a website\" into tasks" }] }
```

- 1 to 20 messages, oldest first. `role` is `user` or `assistant`, and the last one must be `user`.
- A user message has 1 to 2000 characters.

**200**: `application/x-ndjson`, one JSON object per line.

| Line | Meaning |
|---|---|
| `{"type":"node","id":"assistant","status":"running"}` | A node started (`running`) or finished (`done`) |
| `{"type":"text","text":"Here is"}` | The next piece of the reply |
| `{"type":"error","message":"…"}` | The run failed. Last line. The message is meant for the visitor |
| `{"type":"end"}` | The reply is complete. Last line |

If neither `end` nor `error` arrives, the connection was cut. A run stops after 30 seconds, or when the client disconnects.

**400** `{ "error": "…" }`: the body isn't valid.
**503** `{ "error": "…" }`: `GOOGLE_API_KEY` is missing on the server.
