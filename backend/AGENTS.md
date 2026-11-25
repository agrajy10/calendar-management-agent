# Backend conventions

- Use Vercel AI SDK for model calls, including `@ai-sdk/openai` for OpenAI models.
- For LLM streaming endpoints, send AI SDK UI message streams. In Express, use `toUIMessageStream` with `pipeUIMessageStreamToResponse`.
