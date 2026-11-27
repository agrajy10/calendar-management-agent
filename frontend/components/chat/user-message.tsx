import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Message, MessageContent } from "@/components/ui/message";
import { MessageMarkdown } from "./message-markdown";

export function UserMessage({ text }: { text: string }) {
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
          <BubbleContent className="rounded-2xl rounded-br-sm px-4 py-3">
            <MessageMarkdown text={text} />
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  );
}
