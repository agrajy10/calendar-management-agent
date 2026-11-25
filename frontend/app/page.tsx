"use client";

import {
  ArrowUp,
  CalendarDays,
  Clock3,
  Focus,
  MessageSquare,
  Plus,
  Users,
} from "lucide-react";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";

const suggestedEvents = [
  {
    title: "Focus time",
    time: "9:30–11:00 AM",
    description: "A quiet block for your most important work.",
    icon: Focus,
    color: "bg-[#eee7fa] text-[#6846a0]",
  },
  {
    title: "Project check-in",
    time: "1:30–2:00 PM",
    description: "A short sync after lunch.",
    icon: Users,
    color: "bg-[#f6ecdf] text-[#875c32]",
  },
];

export default function Home() {
  return (
    <div className="grid h-dvh grid-cols-1 overflow-hidden bg-[#f9f8f5] md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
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
          disabled
          variant="outline"
          className="mt-9 h-10 justify-start rounded-lg border-[#554662] bg-[#302539] px-3 text-[#e9dff3] disabled:opacity-80"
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
            Weekly planning
          </div>
        </section>
      </aside>

      <main className="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)_auto]">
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
                Weekly planning
              </h1>
            </div>
          </div>
          <span className="shrink-0 rounded-full border border-[#e5dcee] bg-[#f6f0fa] px-2.5 py-1 text-xs font-medium text-[#694e7e]">
            Example chat
          </span>
        </header>

        <MessageScrollerProvider defaultScrollPosition="start">
          <MessageScroller>
            <MessageScrollerViewport aria-label="Conversation transcript">
              <MessageScrollerContent className="mx-auto max-w-[47rem] gap-7 px-4 pt-7 pb-8 sm:px-8 sm:pt-10">
                <MessageScrollerItem messageId="example-user">
                  <Message align="end">
                    <MessageContent>
                      <span className="self-end pr-1 text-xs font-medium text-[#685d72]">
                        You
                      </span>
                      <Bubble
                        align="end"
                        variant="muted"
                        className="max-w-[92%] sm:max-w-[82%] [&>[data-slot=bubble-content]]:bg-[#eee7f7]"
                      >
                        <BubbleContent className="rounded-2xl rounded-br-sm px-4 py-3 text-[15px] leading-relaxed text-[#332640]">
                          Can you help me plan a focus block and a project check-in on Tuesday?
                        </BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>

                <MessageScrollerItem messageId="example-assistant">
                  <Message className="gap-3 sm:gap-3.5">
                    <MessageAvatar className="size-8 min-w-8 self-start rounded-lg bg-[#e8dcf9] text-[#6846a0] sm:size-9">
                      <CalendarDays aria-hidden className="size-[17px]" strokeWidth={1.8} />
                    </MessageAvatar>
                    <MessageContent className="gap-3">
                      <span className="pt-0.5 text-xs font-semibold text-[#584566]">
                        Calendar Agent
                      </span>
                      <p className="max-w-[34rem] text-[15px] leading-relaxed text-[#302639]">
                        I’d start with focus time in the morning and put the check-in after lunch. Here’s a draft for Tuesday.
                      </p>
                      <section
                        aria-labelledby="schedule-heading"
                        className="mt-1 overflow-hidden rounded-2xl border border-[#e6deeb] bg-[#fffdfa] shadow-[0_3px_12px_#30214508]"
                      >
                        <h2
                          id="schedule-heading"
                          className="flex items-center gap-2 border-b border-[#eee8ee] bg-[#fcf9fd] px-3.5 py-3 text-sm font-semibold text-[#3b2c46] sm:px-4"
                        >
                          <CalendarDays aria-hidden className="size-4 text-[#7956a5]" />
                          Suggested schedule
                        </h2>
                        <ul className="divide-y divide-[#eee8ee]">
                          {suggestedEvents.map(({ title, time, description, icon: Icon, color }) => (
                            <li
                              key={title}
                              className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 px-3.5 py-3.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:px-4"
                            >
                              <span className={`row-span-2 grid size-9 place-items-center self-start rounded-lg sm:row-span-1 sm:self-center ${color}`}>
                                <Icon aria-hidden className="size-[17px]" strokeWidth={1.8} />
                              </span>
                              <div>
                                <p className="text-sm font-semibold text-[#332640]">{title}</p>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#675d70]">{description}</p>
                              </div>
                              <span className="col-start-2 flex w-fit items-center gap-1.5 rounded-md bg-[#f5f1f6] px-2 py-1 text-xs font-medium whitespace-nowrap text-[#594a64] sm:col-start-auto">
                                <Clock3 aria-hidden className="size-3.5" />
                                {time}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </section>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              </MessageScrollerContent>
            </MessageScrollerViewport>
          </MessageScroller>
        </MessageScrollerProvider>

        <footer className="border-t border-[#ede7ee] bg-[#fdfcf9]">
          <div className="mx-auto max-w-[47rem] px-4 pt-3 pb-3 sm:px-8 sm:pt-4 sm:pb-4">
            <label htmlFor="chat-message" className="sr-only">
              Message Calendar Agent
            </label>
            <InputGroup className="rounded-2xl border-[#dfd5e6] bg-white shadow-[0_4px_18px_#3021450a] has-disabled:bg-white has-disabled:opacity-100 has-[[data-slot=input-group-control]:focus-visible]:border-[#9472bf] has-[[data-slot=input-group-control]:focus-visible]:ring-[#9472bf]/20">
              <InputGroupTextarea
                id="chat-message"
                rows={1}
                placeholder="Ask about your calendar…"
                aria-describedby="composer-status"
                className="max-h-32 min-h-11 w-full px-4 pt-3.5 pb-1 text-[15px] text-[#302639] placeholder:text-[#74667e]"
              />
              <InputGroupAddon align="block-end" className="justify-end px-2.5 pb-2.5 pt-0">
                <InputGroupButton
                  type="button"
                  variant="default"
                  size="sm"
                  disabled
                  className="h-9 rounded-lg bg-[#62458b] px-3 text-white disabled:opacity-65"
                >
                  Send
                  <ArrowUp aria-hidden className="size-4" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <p id="composer-status" className="mt-2 text-center text-xs text-[#6a5e74]">
              Sending is disabled in this preview.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
