import { tool } from "ai";
import { z } from "zod";
import { createEvent, deleteEvent, filterEvents, getEventById } from "./events.js";

const timestamp = z.iso.datetime({ offset: true });
const eventIdInput = z.strictObject({
  eventId: z.uuid().describe("The event ID returned by a calendar lookup."),
});

export const calendarTools = {
  createEvent: tool({
    description: "Create an event with the current calendar user as organizer. Returns the created event, or null if creation did not occur.",
    inputSchema: z.strictObject({
      name: z.string().trim().min(1).describe("The event title."),
      description: z.string().optional().describe("Optional event details."),
      startTime: timestamp.describe("The event start in ISO 8601 with a timezone offset."),
      endTime: timestamp.describe("The event end in ISO 8601 with a timezone offset."),
    }).refine(({ startTime, endTime }) => Date.parse(endTime) > Date.parse(startTime), {
      message: "The end time must be after the start time.",
      path: ["endTime"],
    }),
    execute: createEvent,
  }),

  deleteEvent: tool({
    description: "Delete a specific event that the current user organizes. Use only for a clear request to delete that event. Returns the deleted event, or null if it could not be deleted.",
    inputSchema: eventIdInput,
    execute: ({ eventId }) => deleteEvent(eventId),
  }),

  getEventById: tool({
    description: "Look up one event the current user organizes or attends. Returns the event or null if there is no visible match.",
    inputSchema: eventIdInput,
    execute: ({ eventId }) => getEventById(eventId),
  }),

  filterEvents: tool({
    description: "Find events the current user organizes or attends. Supplied filters are combined and results are ordered by start time.",
    inputSchema: z.strictObject({
      name: z.string().trim().min(1).optional().describe("A case-insensitive substring of the event title."),
      startTime: timestamp.optional().describe("Earliest event start, inclusive."),
      endTime: timestamp.optional().describe("Latest event end, inclusive."),
      createdAt: timestamp.optional().describe("Earliest event creation time, inclusive."),
    }),
    execute: filterEvents,
  }),
};
