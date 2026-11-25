import { ArrowUp, Square } from "lucide-react";
import { useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";

type ChatComposerProps = {
  busy: boolean;
  error: Error | undefined;
  onSend: (text: string) => void;
  onStop: () => void;
};

export function ChatComposer({ busy, error, onSend, onStop }: ChatComposerProps) {
  const [draft, setDraft] = useState("");
  const text = draft.trim();

  function send() {
    if (busy || !text) return;

    onSend(text);
    setDraft("");
  }

  return (
    <footer className="border-t border-[#ede7ee] bg-[#fdfcf9]">
      <form
        className="mx-auto max-w-[47rem] px-4 pt-3 pb-3 sm:px-8 sm:pt-4 sm:pb-4"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        {error ? (
          <p role="alert" className="mb-2 text-sm text-red-700">
            Couldn’t get a reply. Try sending your message again.
          </p>
        ) : null}
        <label htmlFor="chat-message" className="sr-only">
          Message Calendar Agent
        </label>
        <InputGroup className="rounded-2xl border-[#dfd5e6] bg-white shadow-[0_4px_18px_#3021450a] has-disabled:bg-white has-disabled:opacity-100 has-[[data-slot=input-group-control]:focus-visible]:border-[#9472bf] has-[[data-slot=input-group-control]:focus-visible]:ring-[#9472bf]/20">
          <InputGroupTextarea
            id="chat-message"
            rows={1}
            placeholder="Ask about your calendar…"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            className="max-h-32 min-h-11 w-full px-4 pt-3.5 pb-1 text-[15px] text-[#302639] placeholder:text-[#74667e]"
          />
          <InputGroupAddon align="block-end" className="justify-end px-2.5 pb-2.5 pt-0">
            {busy ? (
              <InputGroupButton type="button" variant="outline" size="sm" onClick={onStop}>
                Stop
                <Square aria-hidden className="size-3" />
              </InputGroupButton>
            ) : (
              <InputGroupButton
                type="submit"
                variant="default"
                size="sm"
                disabled={!text}
                className="h-9 rounded-lg bg-[#62458b] px-3 text-white disabled:opacity-65"
              >
                Send
                <ArrowUp aria-hidden className="size-4" />
              </InputGroupButton>
            )}
          </InputGroupAddon>
        </InputGroup>
      </form>
    </footer>
  );
}
