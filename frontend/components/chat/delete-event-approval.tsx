import { Button } from "@/components/ui/button";

export type ApprovalDecision = { id: string; approved: boolean };

export function DeleteEventApproval({
  approvalId,
  onDecision,
}: {
  approvalId: string;
  onDecision?: (decision: ApprovalDecision) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Event deletion approval"
      className="w-full max-w-[34rem] space-y-3 rounded-2xl border border-[#e5ddec] bg-[#fffdfa] p-4"
    >
      <p className="text-sm font-medium text-[#332640]">Delete this event?</p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="destructive"
          disabled={!onDecision}
          onClick={() => onDecision?.({ id: approvalId, approved: true })}
        >
          Delete event
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!onDecision}
          onClick={() => onDecision?.({ id: approvalId, approved: false })}
        >
          Keep event
        </Button>
      </div>
    </div>
  );
}
