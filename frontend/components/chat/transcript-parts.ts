import {
  isToolUIPart,
  type DynamicToolUIPart,
  type TextUIPart,
  type ToolUIPart,
  type UIMessage,
} from "ai";

export type TranscriptPart = TextUIPart | ToolUIPart | DynamicToolUIPart;

export function isTranscriptPart(
  part: UIMessage["parts"][number],
): part is TranscriptPart {
  if (part.type === "text") return part.text.length > 0;
  return isToolUIPart(part);
}
