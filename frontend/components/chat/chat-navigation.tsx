import { CalendarDays, MessageSquare, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

type ChatNavigationProps = {
  disabled: boolean;
  onNewConversation: () => void;
};

export function ChatSidebar({ disabled, onNewConversation }: ChatNavigationProps) {
  return (
    <aside className="hidden min-h-0 flex-col border-r border-[#392f43] bg-[#241c2d] px-5 py-6 text-[#faf7fd] md:flex">
      <div className="flex items-center gap-3 px-1">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#d8c6f9] text-[#302145]">
          <CalendarDays aria-hidden className="size-5" strokeWidth={1.8} />
        </span>
        <span className="text-[15px] font-semibold tracking-[-0.025em]">
          Calendar Agent
        </span>
      </div>

      <Button
        type="button"
        disabled={disabled}
        onClick={onNewConversation}
        variant="outline"
        className="mt-9 h-10 justify-start rounded-lg border-[#554662] bg-[#302539] px-3 text-[#e9dff3] hover:bg-[#41334d] hover:text-white"
      >
        <Plus aria-hidden className="size-4" />
        New conversation
      </Button>

      <section className="mt-9" aria-labelledby="conversations-heading">
        <h2
          id="conversations-heading"
          className="mb-2 px-3 text-xs font-medium text-[#b9a8c6]"
        >
          Conversations
        </h2>
        <div
          aria-current="true"
          className="flex items-center gap-2.5 rounded-lg border border-[#554263] bg-[#3a2d47] px-3 py-2.5 text-sm font-medium text-[#f3e9ff]"
        >
          <MessageSquare aria-hidden className="size-4 shrink-0 text-[#d8c6f9]" />
          Current conversation
        </div>
      </section>
    </aside>
  );
}

export function ChatHeader({ disabled, onNewConversation }: ChatNavigationProps) {
  return (
    <header className="flex min-w-0 items-center justify-between gap-3 border-b border-[#e8e3eb] bg-[#fdfcf9] px-4 py-3.5 sm:px-7 md:min-h-[73px] lg:px-9">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#eee6f9] text-[#6846a0] md:hidden">
          <CalendarDays aria-hidden className="size-[18px]" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#6e6375] md:hidden">
            Calendar Agent
          </p>
          <h1 className="truncate text-base font-semibold tracking-[-0.025em] text-[#261c30] md:text-lg">
            Conversation
          </h1>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label="New conversation"
        disabled={disabled}
        onClick={onNewConversation}
        className="shrink-0 border-[#e5dcee] text-[#694e7e] md:hidden"
      >
        <Plus aria-hidden />
      </Button>
    </header>
  );
}
