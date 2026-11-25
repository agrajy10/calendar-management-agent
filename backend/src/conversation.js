import { openai } from "@ai-sdk/openai";
import { pipeUIMessageStreamToResponse, streamText, toUIMessageStream } from "ai";

export async function streamConversation(req, res) {
  const abort = new AbortController();
  const onClose = () => abort.abort();
  res.once("close", onClose);

  try {
    const result = streamText({
      model: openai.responses(process.env.OPENAI_MODEL),
      prompt: req.body.message,
      providerOptions: { openai: { store: false } },
      abortSignal: abort.signal,
    });

    await pipeUIMessageStreamToResponse({
      response: res,
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } finally {
    res.off("close", onClose);
  }
}
