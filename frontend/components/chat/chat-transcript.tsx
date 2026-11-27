import {
  isToolUIPart,
  type ChatStatus,
  type DynamicToolUIPart,
  type TextUIPart,
  type ToolUIPart,
  type UIMessage,
} from "ai";
import { CalendarDays } from "lucide-react";
import { Fragment, memo } from "react";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { getMessageText } from "./conversation-transport";
import { DeleteEventApproval, type ApprovalDecision } from "./delete-event-approval";
import { EventCards } from "./event-card";
import { ToolProgress } from "./tool-progress";

const emptyTranscript = (
  <div className="my-auto flex flex-col items-center gap-4 text-center">
    <span className="grid size-12 place-items-center rounded-2xl bg-[#e8dcf9] text-[#6846a0]">
      <CalendarDays aria-hidden className="size-6" strokeWidth={1.8} />
    </span>
    <h2 className="text-xl font-semibold tracking-tight text-[#261c30] sm:text-2xl">
      What would you like to plan?
    </h2>
  </div>
);

type TranscriptPart = TextUIPart | ToolUIPart | DynamicToolUIPart;

function isTranscriptPart(
  part: UIMessage["parts"][number],
): part is TranscriptPart {
  return part.type === "text" ? part.text.length > 0 : isToolUIPart(part);
}

export function ChatTranscript({
  messages,
  status,
  onApproval,
}: {
  messages: UIMessage[];
  status: ChatStatus;
  onApproval: (decision: ApprovalDecision) => void;
}) {
  const busy = status === "submitted" || status === "streaming";
  const latest = messages.at(-1);
  const waiting =
    busy &&
    (latest?.role !== "assistant" || !latest.parts.some(isTranscriptPart));

  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="start">
      <MessageScroller>
        <MessageScrollerViewport aria-label="Conversation transcript">
          <MessageScrollerContent className="mx-auto max-w-[47rem] gap-7 px-4 pt-7 pb-8 sm:px-8 sm:pt-10">
            {messages.length === 0
              ? emptyTranscript
              : messages.map((message) => (
                  <TranscriptMessage
                    key={message.id}
                    message={message}
                    active={busy && message === latest}
                    onApproval={(!busy && message === latest && onApproval) || undefined}
                  />
                ))}
            {waiting ? (
              <p role="status" className="text-sm text-[#6a5e74]">
                Waiting for a reply…
              </p>
            ) : null}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}

const TranscriptMessage = memo(function TranscriptMessage({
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
    return text ? (
      <MessageScrollerItem messageId={message.id} scrollAnchor>
        <UserMessage text={text} />
      </MessageScrollerItem>
    ) : null;
  }

  const parts = message.parts.filter(isTranscriptPart);
  if (parts.length === 0) return null;
  return (
    <MessageScrollerItem messageId={message.id}>
      <AssistantMessage parts={parts} active={active} onApproval={onApproval} />
    </MessageScrollerItem>
  );
});

function UserMessage({ text }: { text: string }) {
  return (
    <Message align="end" className="gap-3 sm:gap-3.5">
      <MessageContent>
        <span className="self-end pr-1 text-xs font-medium text-[#685d72]">
          You
        </span>
        <Bubble
          align="end"
          variant="muted"
          className="max-w-[92%] sm:max-w-[82%] [&>[data-slot=bubble-content]]:bg-[#eee7f7]"
        >
          <BubbleContent className="rounded-2xl rounded-br-sm px-4 py-3 text-[15px] leading-relaxed whitespace-pre-wrap text-[#332640]">
            {text}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
}

function AssistantMessage({
  parts,
  active,
  onApproval,
}: {
  parts: TranscriptPart[];
  active: boolean;
  onApproval?: (decision: ApprovalDecision) => void;
}) {
  console.log(parts);
  return (
    <Message className="gap-3 sm:gap-3.5">
      <MessageAvatar className="size-8 min-w-8 self-start rounded-lg bg-[#e8dcf9] text-[#6846a0] sm:size-9">
        <CalendarDays aria-hidden className="size-[17px]" strokeWidth={1.8} />
      </MessageAvatar>
      <MessageContent>
        <span className="pt-0.5 text-xs font-semibold text-[#584566]">
          Calendar Agent
        </span>
        {parts.map((part, index) =>
          part.type === "text" ? (
            <p
              key={index}
              className="max-w-[40rem] text-[15px] leading-relaxed whitespace-pre-wrap text-[#302639]"
            >
              {part.text}
            </p>
          ) : (
            <Fragment key={part.toolCallId}>
              <ToolProgress part={part} active={active} />
              {part.state === "output-available" ? (
                <EventCards output={part.output} />
              ) : null}
              {part.type === "tool-deleteEvent" &&
                part.state === "approval-requested" &&
                !part.approval.isAutomatic && (
                  <DeleteEventApproval approvalId={part.approval.id} onDecision={onApproval} />
                )}
            </Fragment>
          ),
        )}
      </MessageContent>
    </Message>
  );
}
