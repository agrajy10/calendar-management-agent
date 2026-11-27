import { getToolName, type DynamicToolUIPart, type ToolUIPart } from "ai";
import { CircleAlert, CircleCheck, CircleMinus, LoaderCircle } from "lucide-react";
import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";

const labelsByTool: Record<string, { running: string; complete: string; failed: string }> = {
  checkEventConflicts: {
    running: "Checking for conflicts…",
    complete: "Conflict check complete",
    failed: "Couldn’t check for conflicts",
  },
  getEventRequirements: {
    running: "Checking required event details…",
    complete: "Event requirements loaded",
    failed: "Couldn’t load event requirements",
  },
  findEventAttendees: {
    running: "Looking up attendees…",
    complete: "Attendee lookup complete",
    failed: "Couldn’t look up attendees",
  },
  createEvent: {
    running: "Creating event…",
    complete: "Event creation request complete",
    failed: "Couldn’t create the event",
  },
  filterEvents: {
    running: "Searching calendar…",
    complete: "Calendar search complete",
    failed: "Couldn’t search the calendar",
  },
  getEventById: {
    running: "Looking up event…",
    complete: "Event lookup complete",
    failed: "Couldn’t look up the event",
  },
  previewEventUpdate: {
    running: "Preparing proposed changes…",
    complete: "Update preview ready",
    failed: "Couldn’t prepare the update",
  },
  updateEvent: {
    running: "Preparing to save changes…",
    complete: "Event updated",
    failed: "Couldn’t update the event",
  },
  deleteEvent: {
    running: "Removing event…",
    complete: "Event removal request complete",
    failed: "Couldn’t complete the event removal request",
  },
};

const fallbackLabels = {
  running: "Running calendar action…",
  complete: "Calendar action complete",
  failed: "Couldn’t complete the calendar action",
};

function getProgress(part: ToolUIPart | DynamicToolUIPart, active: boolean) {
  const toolName = getToolName(part);
  const labels = labelsByTool[toolName] ?? fallbackLabels;

  if (!active && (part.state === "input-streaming" || part.state === "input-available")) {
    return { label: "Calendar action interrupted", icon: CircleMinus };
  }

  switch (part.state) {
    case "input-streaming":
      return { label: "Preparing calendar action…", icon: LoaderCircle, status: "running" as const };
    case "input-available":
      return { label: labels.running, icon: LoaderCircle, status: "running" as const };
    case "output-available":
      if (toolName === "updateEvent" && part.output === null) {
        return { label: labels.failed, icon: CircleAlert, status: "error" as const };
      }
      if (toolName === "previewEventUpdate" && part.output && typeof part.output === "object" &&
          "error" in part.output) {
        return { label: labels.failed, icon: CircleAlert, status: "error" as const };
      }
      return { label: labels.complete, icon: CircleCheck };
    case "output-denied":
      if (toolName === "updateEvent") return { label: "Changes weren’t saved", icon: CircleMinus };
      return null;
    case "output-error":
      return { label: labels.failed, icon: CircleAlert, status: "error" as const };
    default:
      return null;
  }
}

export function ToolProgress({ part, active }: { part: ToolUIPart | DynamicToolUIPart; active: boolean }) {
  const progress = getProgress(part, active);
  if (!progress) return null;

  const { label, icon: Icon, status } = progress;
  let iconClassName;
  if (status === "running") iconClassName = "motion-safe:animate-spin";

  return (
    <Trace role="status">
      <TraceLine status={status}>
        <TraceIcon>
          <Icon className={iconClassName} />
        </TraceIcon>
        <TraceTitle>{label}</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
