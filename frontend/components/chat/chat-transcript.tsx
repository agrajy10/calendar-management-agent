import type { ChatStatus, UIMessage } from "ai";
import { CalendarDays } from "lucide-react";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import type { ApprovalDecision } from "./delete-event-approval";
import { TranscriptMessage } from "./transcript-message";
import { isTranscriptPart } from "./transcript-parts";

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
            {messages.length === 0 && emptyTranscript}
            {messages.map((message) => {
              const isLatest = message === latest;
              let handleApproval;
              if (isLatest && !busy) handleApproval = onApproval;

              return (
                <TranscriptMessage
                  key={message.id}
                  message={message}
                  active={busy && isLatest}
                  onApproval={handleApproval}
                />
              );
            })}
            {waiting && (
              <p role="status" className="text-sm text-[#6a5e74]">
                Waiting for a reply…
              </p>
            )}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}
