import { tool } from "ai";
import { z } from "zod";
import { calendarEventSchema, toCalendarEvent } from "./calendar-event.js";
import { eventUpdateTools } from "./event-update-tools.js";
import {
  createEvent,
  deleteEvent,
  filterEvents,
  findEventAttendees,
  findEventConflicts,
  getEventById,
  getEventRequirements,
  minimumEventAttendees,
} from "./events.js";

const timestamp = z.iso.datetime({ offset: true });
const eventIdInput = z.strictObject({
  eventId: z.uuid().describe("The event ID returned by a calendar lookup."),
});

export const calendarTools = {
  ...eventUpdateTools,
  checkEventConflicts: tool({
    description: "Check a proposed booking window against all calendar events. Returns overlapping events, including events that cross either boundary. An empty result means no conflicts were found.",
    inputSchema: z.strictObject({
      startTime: timestamp.describe("Start of the proposed booking or day in ISO 8601 with a timezone offset."),
      endTime: timestamp.describe("End of the proposed booking or day in ISO 8601 with a timezone offset."),
    }).refine(({ startTime, endTime }) => Date.parse(endTime) > Date.parse(startTime), {
      message: "The end time must be after the start time.",
      path: ["endTime"],
    }),
    execute: findEventConflicts,
  }),

  getEventRequirements: tool({
    description: "Read the event fields and whether they are required from the database schema, plus the attendee requirement. Use after the proposed booking slot is clear.",
    inputSchema: z.strictObject({}),
    execute: getEventRequirements,
  }),

  findEventAttendees: tool({
    description: "Find registered attendee candidates by a name or email supplied by the user. Excludes the current organizer and returns user IDs for matching candidates.",
    inputSchema: z.strictObject({
      query: z.string().trim().min(1).describe("An attendee name or email supplied by the user."),
    }),
    execute: findEventAttendees,
  }),

  createEvent: tool({
    description: "Create a confirmed event with the current calendar user as organizer and link at least one other registered user as an attendee. Returns the created event or null if creation did not occur.",
    inputSchema: z.strictObject({
      name: z.string().trim().min(1).describe("The event title."),
      description: z.string().optional().describe("Optional event details."),
      startTime: timestamp.describe("The event start in ISO 8601 with a timezone offset."),
      endTime: timestamp.describe("The event end in ISO 8601 with a timezone offset."),
      attendeeIds: z.array(z.uuid()).min(minimumEventAttendees)
        .describe("Attendee user IDs returned by findEventAttendees. Each attendee must be different from the organizer."),
    }).refine(({ startTime, endTime }) => Date.parse(endTime) > Date.parse(startTime), {
      message: "The end time must be after the start time.",
      path: ["endTime"],
    }),
    outputSchema: calendarEventSchema.nullable(),
    execute: async (input) => {
      const event = await createEvent(input);
      return event && toCalendarEvent(event);
    },
  }),

  deleteEvent: tool({
    description: "Request human approval to delete one event found using filterEvents. Only events organized by the current user can be deleted. Returns the deleted event or null after approval.",
    inputSchema: eventIdInput,
    execute: ({ eventId }) => deleteEvent(eventId),
  }),

  getEventById: tool({
    description: "Look up one event the current user organizes or attends. Returns the event or null if there is no visible match.",
    inputSchema: eventIdInput,
    outputSchema: calendarEventSchema.nullable(),
    execute: async ({ eventId }) => {
      const event = await getEventById(eventId);
      return event && toCalendarEvent(event);
    },
  }),

  filterEvents: tool({
    description: "Search all calendar events across organizers and attendees. Use this to find deletion or update candidates. Supplied filters are combined and results are ordered by start time.",
    inputSchema: z.strictObject({
      eventId: z.uuid().optional().describe("An exact event ID if provided by the user."),
      name: z.string().trim().min(1).optional().describe("A case-insensitive substring of the event title."),
      startTime: timestamp.optional().describe("Earliest event start, inclusive."),
      endTime: timestamp.optional().describe("Latest event end, inclusive."),
      createdAt: timestamp.optional().describe("Earliest event creation time, inclusive."),
    }),
    outputSchema: z.array(calendarEventSchema),
    execute: async (input) => (await filterEvents(input)).map(toCalendarEvent),
  }),
};
