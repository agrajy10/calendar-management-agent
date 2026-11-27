import { sql } from "./db.js";

export const minimumEventAttendees = 1;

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

function eventWithAttendees() {
  return sql`e.*, array(
    select u.name
    from user_event ue join users u on u.id = ue.user_id
    where ue.event_id = e.id
    order by u.name, u.id
  ) as attendee_names`;
}

export async function createEvent({ name, description = null, startTime, endTime, attendeeIds = [] }) {
  const userId = getUserId();
  const ids = [...new Set(attendeeIds.map((id) => id.toLowerCase()))];
  if (ids.length < minimumEventAttendees) {
    throw new Error("Choose at least one attendee other than the organizer.");
  }

  return sql.begin(async (tx) => {
    const attendees = await tx`
      select id, name from users
      where id = any(${ids}::uuid[]) and id <> ${userId}
      order by name, id
    `;
    if (attendees.length !== ids.length) {
      throw new Error("Every attendee must be a calendar user other than the organizer.");
    }

    const [event] = await tx`
      insert into events (organizer_id, name, description, start_time, end_time)
      select id, ${name}::varchar, ${description}::varchar,
        ${startTime}::timestamptz, ${endTime}::timestamptz
      from users
      where id = ${userId}
      returning *
    `;
    if (!event) return null;

    const links = attendees.map(({ id }) => ({ event_id: event.id, user_id: id }));
    await tx`insert into user_event ${tx(links, "event_id", "user_id")}`;
    return {
      ...event,
      attendee_ids: attendees.map(({ id }) => id),
      attendee_names: attendees.map(({ name }) => name),
    };
  });
}

async function planEventUpdate(query, userId, eventId, changes) {
  const [event] = await query`
    select ${eventWithAttendees()}, array(
      select ue.user_id from user_event ue
      where ue.event_id = e.id order by ue.user_id
    ) as attendee_ids
    from events e where e.id = ${eventId} and e.organizer_id = ${userId}
  `;
  if (!event) return null;

  const startTime = changes.startTime ?? event.start_time;
  const endTime = changes.endTime ?? event.end_time;
  if (new Date(endTime) <= new Date(startTime)) {
    return { error: "The event must end after it starts." };
  }

  const currentIds = new Set(event.attendee_ids);
  const removeIds = (changes.removeAttendeeIds ?? []).map((id) => id.toLowerCase());
  const addIds = (changes.addAttendeeIds ?? []).map((id) => id.toLowerCase());
  if (removeIds.some((id) => !currentIds.has(id))) {
    return { error: "Only attendees currently on the event can be removed." };
  }
  const nextIds = new Set([...currentIds, ...addIds]);
  for (const id of removeIds) nextIds.delete(id);
  const eligibleIds = [...nextIds].filter((id) => id !== userId.toLowerCase());
  if (eligibleIds.length < minimumEventAttendees) {
    return { error: "Keep at least one attendee other than the organizer." };
  }

  const attendees = await query`
    select id, name from users where id = any(${[...nextIds]}::uuid[]) order by name, id
  `;
  if (attendees.length !== nextIds.size || addIds.includes(userId.toLowerCase())) {
    return { error: "New attendees must be registered users other than the organizer." };
  }

  return {
    event: {
      ...event,
      name: changes.name ?? event.name,
      start_time: startTime,
      end_time: endTime,
      attendee_names: attendees.map(({ name }) => name),
    },
    addIds: [...nextIds].filter((id) => !currentIds.has(id)),
    removeIds,
  };
}

export async function previewEventUpdate({ eventId, changes }) {
  return planEventUpdate(sql, getUserId(), eventId, changes);
}

export async function updateEvent({ eventId, changes }) {
  const userId = getUserId();
  return sql.begin(async (tx) => {
    const [ownedEvent] = await tx`
      select id from events where id = ${eventId} and organizer_id = ${userId} for update
    `;
    if (!ownedEvent) return null;

    const plan = await planEventUpdate(tx, userId, eventId, changes);
    if (!plan || plan.error) return null;

    const [event] = await tx`
      update events set
        name = coalesce(${changes.name ?? null}::varchar, name),
        start_time = coalesce(${changes.startTime ?? null}::timestamptz, start_time),
        end_time = coalesce(${changes.endTime ?? null}::timestamptz, end_time)
      where id = ${eventId} and organizer_id = ${userId}
      returning *
    `;
    if (!event) return null;
    if (plan.removeIds.length > 0) {
      await tx`delete from user_event where event_id = ${eventId} and user_id = any(${plan.removeIds}::uuid[])`;
    }
    if (plan.addIds.length > 0) {
      const links = plan.addIds.map((userId) => ({ event_id: eventId, user_id: userId }));
      await tx`insert into user_event ${tx(links, "event_id", "user_id")}`;
    }
    return { ...event, attendee_names: plan.event.attendee_names };
  });
}

export async function getEventRequirements() {
  const fields = await sql`
    select attname as name, pg_catalog.format_type(atttypid, atttypmod) as type,
      attnotnull as required
    from pg_catalog.pg_attribute
    where attrelid = 'events'::regclass
      and attnum > 0 and not attisdropped and not atthasdef
      and attidentity = '' and attgenerated = ''
      and attname <> 'organizer_id'
    order by attnum
  `;
  return { fields, attendees: { minimum: minimumEventAttendees, excludesOrganizer: true } };
}

export async function findEventAttendees({ query }) {
  const userId = getUserId();
  return sql`
    select id, name, email from users
    where id <> ${userId}
      and (strpos(lower(name), lower(${query})) > 0 or lower(email) = lower(${query}))
    order by (lower(name) = lower(${query}) or lower(email) = lower(${query})) desc, name, id
    limit 10
  `;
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
    select ${eventWithAttendees()} from events e
    where e.id = ${eventId} and ${visibleTo(userId)}
  `;
  return event ?? null;
}

export async function findEventConflicts({ startTime, endTime }) {
  return sql`
    select e.name, e.start_time, e.end_time
    from events e
    where e.start_time < ${endTime} and e.end_time > ${startTime}
    order by e.start_time, e.id
  `;
}

export async function filterEvents({ eventId, name, startTime, endTime, createdAt } = {}) {
  const conditions = [];
  if (eventId != null) conditions.push(sql`e.id = ${eventId}`);
  if (name != null) conditions.push(sql`strpos(lower(e.name), lower(${name})) > 0`);
  if (startTime != null) conditions.push(sql`e.start_time >= ${startTime}`);
  if (endTime != null) conditions.push(sql`e.end_time <= ${endTime}`);
  if (createdAt != null) conditions.push(sql`e.created_at >= ${createdAt}`);

  const where = conditions.length > 0
    ? sql`where ${conditions.reduce((left, right) => sql`${left} and ${right}`)}`
    : sql``;

  return sql`
    select ${eventWithAttendees()} from events e
    ${where}
    order by e.start_time, e.id
  `;
}
