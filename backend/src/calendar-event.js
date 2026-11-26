import { z } from "zod";

export const calendarEventSchema = z.strictObject({
  type: z.literal("event"),
  id: z.guid(),
  title: z.string(),
  description: z.string().nullable(),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  attendees: z.array(z.string()),
});

export function toCalendarEvent(row) {
  return calendarEventSchema.parse({
    type: "event",
    id: row.id,
    title: row.name,
    description: row.description ?? null,
    startTime: new Date(row.start_time).toISOString(),
    endTime: new Date(row.end_time).toISOString(),
    attendees: row.attendee_names,
  });
}
