import { DefaultChatTransport, type UIMessage } from "ai";

export function getMessageText(message: UIMessage) {
  return message.parts.filter((part) => part.type === "text").map((part) => part.text).join("");
}

export function createConversationTransport(api: string) {
  return new DefaultChatTransport({
    api,
    // Send the newest message or an explicit approval decision with the chat ID.
    prepareSendMessagesRequest({ id, messages, body }) {
      if (typeof body?.approvalId === "string" && typeof body.approved === "boolean") {
        return { body: { chatId: id, approvalId: body.approvalId, approved: body.approved } };
      }

      const latest = messages.at(-1);
      return { body: { chatId: id, message: latest && getMessageText(latest) } };
    },
  });
}
