import { calendarEventSchema } from "./calendar-event";
import { EventCard } from "./event-card";

export function EventCards({ output }: { output: unknown }) {
  const items = [output].flat();

  return items.map((item) => {
    const parsed = calendarEventSchema.safeParse(item);
    if (!parsed.success) return null;
    return <EventCard key={parsed.data.id} event={parsed.data} />;
  });
}
