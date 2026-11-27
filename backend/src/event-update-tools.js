import { randomUUID } from "node:crypto";
import { tool } from "ai";
import { z } from "zod";
import { calendarEventSchema, toCalendarEvent } from "./calendar-event.js";
import { previewEventUpdate, updateEvent } from "./events.js";

const timestamp = z.iso.datetime({ offset: true });
const updateChanges = z.strictObject({
  name: z.string().trim().min(1).optional().describe("The new title."),
  startTime: timestamp.optional().describe("The new start in ISO 8601 with a timezone offset."),
  endTime: timestamp.optional().describe("The new end in ISO 8601 with a timezone offset."),
  addAttendeeIds: z.array(z.uuid()).min(1).optional().describe("Registered user IDs to add."),
  removeAttendeeIds: z.array(z.uuid()).min(1).optional().describe("Current attendee user IDs to remove."),
}).refine((changes) => Object.values(changes).some((value) => value !== undefined), {
  message: "Supply at least one change.",
}).refine(({ addAttendeeIds = [], removeAttendeeIds = [] }) => {
  const removals = new Set(removeAttendeeIds.map((id) => id.toLowerCase()));
  return !addAttendeeIds.some((id) => removals.has(id.toLowerCase()));
}, { message: "An attendee cannot be both added and removed." });

const previewSchema = z.strictObject({
  type: z.literal("event-update-preview"),
  previewId: z.uuid(),
  event: calendarEventSchema,
  changes: updateChanges,
});

function toolResults(message) {
  if (message.role !== "tool") return [];
  return message.content.filter((part) =>
    part.type === "tool-result" && part.output.type === "json",
  );
}

function findPreview(messages, previewId) {
  for (let index = messages.length - 1; index >= 0; index--) {
    const message = messages[index];
    if (message.role === "user") return;
    for (const result of toolResults(message)) {
      if (result.toolName !== "previewEventUpdate" || result.output.value?.previewId !== previewId) continue;
      const parsed = previewSchema.safeParse(result.output.value);
      if (parsed.success) return parsed.data;
    }
  }
}

export function approveEventUpdate({ previewId }, { messages }) {
  if (findPreview(messages, previewId)) return "user-approval";
  return { type: "denied", reason: "Prepare the update preview in this turn before requesting approval." };
}

export const eventUpdateTools = {
  previewEventUpdate: tool({
    description: "Prepare a structured preview of changes to an event after looking it up. Does not save changes. Returns a previewId for updateEvent, or an error explaining what needs clarification.",
    inputSchema: z.strictObject({ eventId: z.uuid(), changes: updateChanges }),
    outputSchema: z.union([previewSchema, z.strictObject({ error: z.string() })]),
    execute: async ({ eventId, changes }, { messages }) => {
      const found = messages.some((message) => toolResults(message).some(({ toolName, output }) => {
        if (toolName === "getEventById") return output.value?.id === eventId;
        return toolName === "filterEvents" && Array.isArray(output.value) &&
          output.value.some((event) => event.id === eventId);
      }));
      if (!found) return { error: "Look up the event before preparing changes." };

      const plan = await previewEventUpdate({ eventId, changes });
      if (!plan) return { error: "The event could not be found among the events you organize." };
      if (plan.error) return { error: plan.error };
      return {
        type: "event-update-preview",
        previewId: randomUUID(),
        event: toCalendarEvent(plan.event),
        changes,
      };
    },
  }),

  updateEvent: tool({
    description: "Request approval to save the exact changes in a fresh preview. Returns the updated event card after approval, or null if the update could not be applied.",
    inputSchema: z.strictObject({ previewId: z.uuid() }),
    outputSchema: calendarEventSchema.nullable(),
    execute: async ({ previewId }, { messages }) => {
      const preview = findPreview(messages, previewId);
      if (!preview) return null;

      const event = await updateEvent({
        eventId: preview.event.id,
        changes: preview.changes,
      });
      return event && toCalendarEvent(event);
    },
  }),
};
