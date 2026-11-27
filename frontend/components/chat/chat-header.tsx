import { CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

type ChatNavigationProps = {
  disabled: boolean;
  onNewConversation: () => void;
};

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
