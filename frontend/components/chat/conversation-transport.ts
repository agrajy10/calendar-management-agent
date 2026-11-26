import { DefaultChatTransport, type UIMessage } from "ai";

export function getMessageText(message: UIMessage) {
  return message.parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("");
}

export function createConversationTransport(api: string) {
  return new DefaultChatTransport({
    api,
    // Send one message and its chat ID so the backend can load the corresponding history.
    prepareSendMessagesRequest({ id, messages }) {
      const latest = messages.at(-1);
      return { body: { chatId: id, message: latest && getMessageText(latest) } };
    },
  });
}
