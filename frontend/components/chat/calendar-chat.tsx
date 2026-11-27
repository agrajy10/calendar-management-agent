"use client";

import { useChat } from "@ai-sdk/react";
import { generateId } from "ai";
import { useMemo, useState } from "react";
import { ChatComposer } from "./chat-composer";
import { ChatHeader } from "./chat-header";
import { ChatSidebar } from "./chat-sidebar";
import { ChatTranscript } from "./chat-transcript";
import { createConversationTransport } from "./conversation-transport";
import type { ApprovalDecision } from "./delete-event-approval";

export function CalendarChat({ api }: { api: string }) {
  const transport = useMemo(() => createConversationTransport(api), [api]);
  // A new chat ID selects fresh history and remounts the composer to clear its draft.
  const [chatId, setChatId] = useState<string>();
  const { messages, sendMessage, status, stop, error, addToolApprovalResponse } =
    useChat({ id: chatId, transport });
  const busy = status === "submitted" || status === "streaming";

  function newConversation() {
    setChatId(generateId());
  }

  async function submitApproval({ id, approved }: ApprovalDecision) {
    await addToolApprovalResponse({ id, approved });
    await sendMessage(undefined, { body: { approvalId: id, approved } });
  }

  return (
    <div className="grid h-dvh grid-cols-1 overflow-hidden bg-[#f9f8f5] md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
      <ChatSidebar disabled={busy} onNewConversation={newConversation} />
      <main className="grid min-h-0 min-w-0 grid-rows-[auto_minmax(0,1fr)_auto]">
        <ChatHeader disabled={busy} onNewConversation={newConversation} />
        <ChatTranscript messages={messages} status={status} onApproval={submitApproval} />
        <ChatComposer
          key={chatId}
          busy={busy}
          error={error}
          onSend={(text) => void sendMessage({ text })}
          onStop={stop}
        />
      </main>
    </div>
  );
}
