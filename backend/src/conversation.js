import { readFileSync } from "node:fs";
import { openai } from "@ai-sdk/openai";
import {
  isStepCount,
  pipeUIMessageStreamToResponse,
  streamText,
  toUIMessageStream,
} from "ai";
import { calendarTools } from "./calendar-tools.js";
import { approveEventUpdate } from "./event-update-tools.js";

const calendarInstructions = readFileSync(
  new URL("../prompts/calendar-manager.md", import.meta.url),
  "utf8",
);
const historyByChatId = new Map();
const activeChats = new Set();

export async function streamConversation(req, res) {
  const { chatId, message, approvalId, approved } = req.body;
  if (activeChats.has(chatId)) {
    return res
      .status(409)
      .json({ error: "A reply is already streaming for this conversation." });
  }

  const history = historyByChatId.get(chatId) ?? [];
  let nextMessage = { role: "user", content: message };
  if (approvalId !== undefined) {
    const parts = history.flatMap(({ content }) => Array.isArray(content) ? content : []);
    const requested = parts.some((part) =>
      part.type === "tool-approval-request" && part.approvalId === approvalId && !part.isAutomatic,
    );
    const answered = parts.some((part) =>
      part.type === "tool-approval-response" && part.approvalId === approvalId,
    );
    if (!requested || answered) {
      return res.status(409).json({ error: "This approval is no longer pending for this conversation." });
    }
    nextMessage = {
      role: "tool",
      content: [{ type: "tool-approval-response", approvalId, approved }],
    };
  }

  const messages = [...history, nextMessage];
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
      toolApproval: {
        deleteEvent: "user-approval",
        updateEvent: approveEventUpdate,
      },
      stopWhen: isStepCount(10),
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
