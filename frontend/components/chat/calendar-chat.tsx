"use client";

import { useChat } from "@ai-sdk/react";
import { generateId } from "ai";
import { useMemo, useState } from "react";
import { ChatComposer } from "./chat-composer";
import { ChatHeader, ChatSidebar } from "./chat-navigation";
import { ChatTranscript } from "./chat-transcript";
import { createConversationTransport } from "./conversation-transport";

export function CalendarChat({ api }: { api: string }) {
  const transport = useMemo(() => createConversationTransport(api), [api]);
  // A new chat ID selects fresh history and remounts the composer to clear its draft.
  const [chatId, setChatId] = useState<string>();
  const { id, messages, sendMessage, status, stop, error } =
    useChat({ id: chatId, transport });
  const busy = status === "submitted" || status === "streaming";

  function newConversation() {
    setChatId(generateId());
  }

  return (
    <div className="grid h-dvh grid-cols-1 overflow-hidden bg-[#f9f8f5] md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
      <ChatSidebar disabled={busy} onNewConversation={newConversation} />
      <main className="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)_auto]">
        <ChatHeader disabled={busy} onNewConversation={newConversation} />
        <ChatTranscript messages={messages} waiting={status === "submitted"} />
        <ChatComposer
          key={id}
          busy={busy}
          error={error}
          onSend={(text) => void sendMessage({ text })}
          onStop={stop}
        />
      </main>
    </div>
  );
}
