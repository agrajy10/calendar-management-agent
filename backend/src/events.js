import { sql } from "./db.js";

function getUserId() {
  const userId = process.env.USER_ID;
  if (!userId) throw new Error("USER_ID is not configured.");
  return userId;
}

function visibleTo(userId) {
  return sql`(
    e.organizer_id = ${userId}
    or exists (
      select 1 from user_event ue
      where ue.event_id = e.id and ue.user_id = ${userId}
    )
  )`;
}

export async function createEvent({ name, description = null, startTime, endTime }) {
  const userId = getUserId();
  const [event] = await sql`
    insert into events (organizer_id, name, description, start_time, end_time)
    select id, ${name}::varchar, ${description}::varchar,
      ${startTime}::timestamptz, ${endTime}::timestamptz
    from users
    where id = ${userId}
    returning *
  `;
  return event ?? null;
}

export async function deleteEvent(eventId) {
  const userId = getUserId();

  return sql.begin(async (tx) => {
    const [ownedEvent] = await tx`
      select id from events
      where id = ${eventId} and organizer_id = ${userId}
      for update
    `;
    if (!ownedEvent) return null;

    await tx`delete from user_event where event_id = ${ownedEvent.id}`;

    const [event] = await tx`
      delete from events
      where id = ${ownedEvent.id} and organizer_id = ${userId}
      returning *
    `;
    return event ?? null;
  });
}

export async function getEventById(eventId) {
  const userId = getUserId();
  const [event] = await sql`
    select e.* from events e
    where e.id = ${eventId} and ${visibleTo(userId)}
  `;
  return event ?? null;
}

export async function filterEvents({ name, startTime, endTime, createdAt } = {}) {
  const userId = getUserId();

  return sql`
    select e.* from events e
    where ${visibleTo(userId)}
    ${name == null ? sql`` : sql`and strpos(lower(e.name), lower(${name})) > 0`}
    ${startTime == null ? sql`` : sql`and e.start_time >= ${startTime}`}
    ${endTime == null ? sql`` : sql`and e.end_time <= ${endTime}`}
    ${createdAt == null ? sql`` : sql`and e.created_at >= ${createdAt}`}
    order by e.start_time, e.id
  `;
}
