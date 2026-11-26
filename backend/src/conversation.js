import { readFileSync } from "node:fs";
import { openai } from "@ai-sdk/openai";
import {
  isStepCount,
  pipeUIMessageStreamToResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { calendarTools } from "./calendar-tools.js";

const calendarInstructions = readFileSync(
  new URL("../prompts/calendar-manager.md", import.meta.url),
  "utf8",
);
const historyByChatId = new Map();
const activeChats = new Set();

export async function streamConversation(req, res) {
  const { chatId, message } = req.body;
  if (activeChats.has(chatId)) {
    return res
      .status(409)
      .json({ error: "A reply is already streaming for this conversation." });
  }

  const messages = [
    ...(historyByChatId.get(chatId) ?? []),
    { role: "user", content: message },
  ];
  activeChats.add(chatId);
  const abort = new AbortController();
  const onClose = () => abort.abort();
  res.once("close", onClose);

  try {
    const result = streamText({
      model: openai.responses(process.env.OPENAI_MODEL),
      instructions: `${calendarInstructions}\n\nCurrent time (UTC): ${new Date().toISOString()}`,
      messages,
      tools: calendarTools,
      stopWhen: isStepCount(5),
      providerOptions: { openai: { store: false } },
      abortSignal: abort.signal,
      onEnd: ({ finishReason, responseMessages }) => {
        if (
          !abort.signal.aborted &&
          finishReason !== "error" &&
          finishReason !== "interrupted"
        ) {
          historyByChatId.set(chatId, [...messages, ...responseMessages]);
        }
      },
    });

    await pipeUIMessageStreamToResponse({
      response: res,
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } finally {
    res.off("close", onClose);
    activeChats.delete(chatId);
  }
}
