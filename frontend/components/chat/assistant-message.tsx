import { CalendarDays } from "lucide-react";
import { z } from "zod";
import { Message, MessageAvatar, MessageContent } from "@/components/ui/message";
import { calendarEventSchema, type CalendarEvent } from "./calendar-event";
import type { ApprovalDecision } from "./delete-event-approval";
import { ToolResponse } from "./tool-response";
import type { TranscriptPart } from "./transcript-parts";

const eventUpdatePreview = z.object({
  type: z.literal("event-update-preview"),
  previewId: z.uuid(),
  event: calendarEventSchema,
});

function getUpdatePreviews(parts: TranscriptPart[]) {
  const previews = new Map<string, CalendarEvent>();

  for (const part of parts) {
    if (part.type !== "tool-previewEventUpdate" || part.state !== "output-available") continue;
    const parsed = eventUpdatePreview.safeParse(part.output);
    if (parsed.success) previews.set(parsed.data.previewId, parsed.data.event);
  }

  return previews;
}

export function AssistantMessage({
  parts,
  active,
  onApproval,
}: {
  parts: TranscriptPart[];
  active: boolean;
  onApproval?: (decision: ApprovalDecision) => void;
}) {
  const updatePreviews = getUpdatePreviews(parts);

  return (
    <Message className="gap-3 sm:gap-3.5">
      <MessageAvatar className="size-8 min-w-8 self-start rounded-lg bg-[#e8dcf9] text-[#6846a0] sm:size-9">
        <CalendarDays aria-hidden className="size-[17px]" strokeWidth={1.8} />
      </MessageAvatar>
      <MessageContent>
        <span className="pt-0.5 text-xs font-semibold text-[#584566]">
          Calendar Agent
        </span>
        {parts.map((part, index) => {
          if (part.type === "text") {
            return (
              <p
                key={index}
                className="max-w-[40rem] text-[15px] leading-relaxed whitespace-pre-wrap text-[#302639]"
              >
                {part.text}
              </p>
            );
          }

          return (
            <ToolResponse
              key={part.toolCallId}
              part={part}
              active={active}
              updatePreviews={updatePreviews}
              onApproval={onApproval}
            />
          );
        })}
      </MessageContent>
    </Message>
  );
}
