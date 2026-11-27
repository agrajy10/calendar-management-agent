import type { DynamicToolUIPart, ToolUIPart } from "ai";
import { z } from "zod";
import type { CalendarEvent } from "./calendar-event";
import { DeleteEventApproval, type ApprovalDecision } from "./delete-event-approval";
import { EventCards } from "./event-cards";
import { ToolProgress } from "./tool-progress";
import { UpdateEventApproval } from "./update-event-approval";

const updateInput = z.object({ previewId: z.uuid() });

export function ToolResponse({
  part,
  active,
  updatePreviews,
  onApproval,
}: {
  part: ToolUIPart | DynamicToolUIPart;
  active: boolean;
  updatePreviews: ReadonlyMap<string, CalendarEvent>;
  onApproval?: (decision: ApprovalDecision) => void;
}) {
  if (part.state === "approval-requested" && !part.approval.isAutomatic) {
    if (part.type === "tool-updateEvent") {
      const input = updateInput.safeParse(part.input);
      if (!input.success) return null;
      const event = updatePreviews.get(input.data.previewId);
      if (!event) return null;

      return (
        <UpdateEventApproval
          approvalId={part.approval.id}
          event={event}
          onDecision={onApproval}
        />
      );
    }

    if (part.type === "tool-deleteEvent") {
      return <DeleteEventApproval approvalId={part.approval.id} onDecision={onApproval} />;
    }
  }

  return (
    <>
      <ToolProgress part={part} active={active} />
      {part.state === "output-available" && <EventCards output={part.output} />}
    </>
  );
}
