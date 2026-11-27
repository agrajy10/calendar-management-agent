import type { UIMessage } from "ai";
import { memo } from "react";
import { MessageScrollerItem } from "@/components/ui/message-scroller";
import { AssistantMessage } from "./assistant-message";
import { getMessageText } from "./conversation-transport";
import type { ApprovalDecision } from "./delete-event-approval";
import { isTranscriptPart } from "./transcript-parts";
import { UserMessage } from "./user-message";

export const TranscriptMessage = memo(function TranscriptMessage({
  message,
  active,
  onApproval,
}: {
  message: UIMessage;
  active: boolean;
  onApproval?: (decision: ApprovalDecision) => void;
}) {
  if (message.role === "user") {
    const text = getMessageText(message);
    if (!text) return null;

    return (
      <MessageScrollerItem messageId={message.id} scrollAnchor>
        <UserMessage text={text} />
      </MessageScrollerItem>
    );
  }

  const parts = message.parts.filter(isTranscriptPart);
  if (parts.length === 0) return null;

  return (
    <MessageScrollerItem messageId={message.id}>
      <AssistantMessage parts={parts} active={active} onApproval={onApproval} />
    </MessageScrollerItem>
  );
});
