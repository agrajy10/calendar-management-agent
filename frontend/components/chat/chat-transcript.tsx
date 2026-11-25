import type { UIMessage } from "ai";
import { CalendarDays } from "lucide-react";
import { memo } from "react";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { getMessageText } from "./conversation-transport";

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

export function ChatTranscript({ messages, waiting }: { messages: UIMessage[]; waiting: boolean }) {
  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="start">
      <MessageScroller>
        <MessageScrollerViewport aria-label="Conversation transcript">
          <MessageScrollerContent className="mx-auto max-w-[47rem] gap-7 px-4 pt-7 pb-8 sm:px-8 sm:pt-10">
            {messages.length === 0
              ? emptyTranscript
              : messages.map((message) => <TranscriptMessage key={message.id} message={message} />)}
            {waiting ? (
              <p role="status" className="text-sm text-[#6a5e74]">Waiting for a reply…</p>
            ) : null}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}

const TranscriptMessage = memo(function TranscriptMessage({ message }: { message: UIMessage }) {
  const text = getMessageText(message);
  if (!text) return null;

  const fromUser = message.role === "user";
  return (
    <MessageScrollerItem messageId={message.id} scrollAnchor={fromUser}>
      {fromUser ? <UserMessage text={text} /> : <AssistantMessage text={text} />}
    </MessageScrollerItem>
  );
});

function UserMessage({ text }: { text: string }) {
  return (
    <Message align="end" className="gap-3 sm:gap-3.5">
      <MessageContent>
        <span className="self-end pr-1 text-xs font-medium text-[#685d72]">You</span>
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

function AssistantMessage({ text }: { text: string }) {
  return (
    <Message className="gap-3 sm:gap-3.5">
      <MessageAvatar className="size-8 min-w-8 self-start rounded-lg bg-[#e8dcf9] text-[#6846a0] sm:size-9">
        <CalendarDays aria-hidden className="size-[17px]" strokeWidth={1.8} />
      </MessageAvatar>
      <MessageContent>
        <span className="pt-0.5 text-xs font-semibold text-[#584566]">Calendar Agent</span>
        <p className="max-w-[40rem] text-[15px] leading-relaxed whitespace-pre-wrap text-[#302639]">
          {text}
        </p>
      </MessageContent>
    </Message>
  );
}
