import { Streamdown } from "streamdown";

export function MessageMarkdown({ text }: { text: string }) {
  return (
    <Streamdown
      controls={false}
      className="min-w-0 max-w-full text-[15px] leading-relaxed text-[#302639]"
    >
      {text}
    </Streamdown>
  );
}
