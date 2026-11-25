import { DefaultChatTransport, type UIMessage } from "ai";

export function getMessageText(message: UIMessage) {
  return message.parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("");
}

export function createConversationTransport(api: string) {
  return new DefaultChatTransport({
    api,
    // Send the latest message as { message } because the backend accepts one text message per request.
    prepareSendMessagesRequest({ messages }) {
      const latest = messages.at(-1);
      return { body: { message: latest && getMessageText(latest) } };
    },
  });
}
