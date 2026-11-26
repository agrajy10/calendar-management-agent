import { readFileSync } from "node:fs";
import { openai } from "@ai-sdk/openai";
import { isStepCount, pipeUIMessageStreamToResponse, streamText, toUIMessageStream } from "ai";
import { calendarTools } from "./calendar-tools.js";

const calendarInstructions = readFileSync(
  new URL("../prompts/calendar-manager.md", import.meta.url),
  "utf8",
);

export async function streamConversation(req, res) {
  const abort = new AbortController();
  const onClose = () => abort.abort();
  res.once("close", onClose);

  try {
    const result = streamText({
      model: openai.responses(process.env.OPENAI_MODEL),
      instructions: `${calendarInstructions}\n\nCurrent time (UTC): ${new Date().toISOString()}`,
      prompt: req.body.message,
      tools: calendarTools,
      stopWhen: isStepCount(5),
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
