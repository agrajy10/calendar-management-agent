import { Button } from "@/components/ui/button";
import type { CalendarEvent } from "./calendar-event";
import type { ApprovalDecision } from "./delete-event-approval";
import { EventCard } from "./event-card";

export function UpdateEventApproval({
  approvalId,
  event,
  onDecision,
}: {
  approvalId: string;
  event: CalendarEvent;
  onDecision?: (decision: ApprovalDecision) => void;
}) {
  return (
    <div role="group" aria-label="Event update approval" className="w-full max-w-[34rem] space-y-3">
      <p className="text-sm font-medium text-[#332640]">Save these changes?</p>
      <EventCard event={event} />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          disabled={!onDecision}
          onClick={() => onDecision?.({ id: approvalId, approved: true })}
        >
          Save changes
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!onDecision}
          onClick={() => onDecision?.({ id: approvalId, approved: false })}
        >
          Keep original
        </Button>
      </div>
    </div>
  );
}
