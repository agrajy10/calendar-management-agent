import { CalendarDays, Clock3, UsersRound } from "lucide-react";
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
type CalendarEvent = z.infer<typeof calendarEventSchema>;

const eventDate = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});
const eventTime = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function EventCards({ output }: { output: unknown }) {
  const items = Array.isArray(output) ? output : [output];

  return items.map((item) => {
    const parsed = calendarEventSchema.safeParse(item);
    return parsed.success ? <EventCard key={parsed.data.id} event={parsed.data} /> : null;
  });
}

function EventCard({ event }: { event: CalendarEvent }) {
  const start = new Date(event.startTime);
  const end = new Date(event.endTime);
  const startDate = eventDate.format(start);
  const endDate = eventDate.format(end);

  return (
    <article className="w-full max-w-[34rem] rounded-2xl border border-[#e5ddec] bg-[#fffdfa] p-4 text-[#332640] shadow-[0_3px_12px_#30214508]">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#eee7f7] text-[#6846a0]">
          <CalendarDays className="size-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold wrap-break-word">{event.title}</h3>
          <p className="mt-0.5 text-sm text-[#675d70]">{startDate}</p>
        </div>
      </div>

      <div className="mt-3 space-y-2 text-sm text-[#594a64]">
        <div className="flex items-start gap-2">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-[#7956a5]" aria-hidden />
          <p className="tabular-nums">
            <time dateTime={event.startTime}>{eventTime.format(start)}</time>
            {" – "}
            <time dateTime={event.endTime}>
              {startDate === endDate ? "" : `${endDate}, `}
              {eventTime.format(end)}
            </time>
          </p>
        </div>
        {event.attendees.length > 0 ? (
          <div className="flex items-start gap-2">
            <UsersRound className="mt-0.5 size-4 shrink-0 text-[#7956a5]" aria-hidden />
            <p className="min-w-0 wrap-break-word">
              <span className="font-medium">Attendees</span>{" · "}
              {event.attendees.join(", ")}
            </p>
          </div>
        ) : null}
      </div>

      {event.description ? (
        <p className="mt-3 border-t border-[#eee8ee] pt-3 text-sm leading-relaxed whitespace-pre-wrap wrap-break-word text-[#675d70]">
          {event.description}
        </p>
      ) : null}
    </article>
  );
}
