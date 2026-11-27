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

export type CalendarEvent = z.infer<typeof calendarEventSchema>;
