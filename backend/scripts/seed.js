import { faker } from "@faker-js/faker";
import { sql } from "../src/db.js";

const minute = 60_000;
const week = 7 * 24 * 60 * minute;
const durations = [30, 60, 90, 120].map((minutes) => minutes * minute);
const eventNames = [
  "Project kickoff",
  "Design review",
  "Sprint planning",
  "Customer interview",
  "Team retro",
  "Roadmap review",
  "Demo session",
  "Team workshop",
];

function scheduleEvents(now, existingEvents) {
  const events = [];
  const firstSlot = Math.ceil(now / (30 * minute)) * 30 * minute;

  for (let weekIndex = 0; weekIndex < 3; weekIndex += 1) {
    const weekEnd = now + (weekIndex + 1) * week;
    const available = [];

    // Slots are two hours apart, so durations up to two hours can never overlap.
    for (let start = firstSlot + weekIndex * week; start < weekEnd; start += 120 * minute) {
      const fittingDurations = durations.filter((duration) => {
        const end = start + duration;
        return end <= weekEnd && !existingEvents.some((event) => (
          start < event.end_time && end > event.start_time
        ));
      });

      if (fittingDurations.length > 0) {
        available.push({
          start_time: new Date(start),
          end_time: new Date(start + faker.helpers.arrayElement(fittingDurations)),
        });
      }
    }

    if (available.length < 8) {
      throw new Error(`Fewer than eight free event slots in week ${weekIndex + 1}.`);
    }
    events.push(...faker.helpers.arrayElements(available, 8));
  }

  return events;
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to seed the calendar.");
}

try {
  const counts = await sql.begin(async (tx) => {
    await tx`set local lock_timeout = '5s'`;
    await tx`lock table events in share row exclusive mode`;

    const now = Date.now();
    const existingEvents = await tx`
      select start_time, end_time from events
      where start_time < ${new Date(now + 3 * week)} and end_time > ${new Date(now)}
    `;
    const schedule = scheduleEvents(now, existingEvents);

    const users = Array.from({ length: 4 }, () => {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      return {
        name: `${firstName} ${lastName}`,
        email: faker.internet.email({ firstName, lastName, provider: "example.test" }),
      };
    });
    const insertedUsers = await tx`insert into users ${tx(users, "name", "email")} returning id`;
    const userIds = insertedUsers.map(({ id }) => id);

    const events = schedule.map((slot) => ({
      ...slot,
      organizer_id: faker.helpers.arrayElement(userIds),
      name: faker.helpers.arrayElement(eventNames),
      description: faker.lorem.sentence(),
    }));
    const insertedEvents = await tx`
      insert into events ${tx(events, "start_time", "end_time", "organizer_id", "name", "description")}
      returning id, organizer_id
    `;

    const attendees = insertedEvents.flatMap(({ id, organizer_id }) => {
      const eligibleUsers = userIds.filter((userId) => userId !== organizer_id);
      return faker.helpers.arrayElements(eligibleUsers, { min: 1, max: eligibleUsers.length })
        .map((userId) => ({ event_id: id, user_id: userId }));
    });
    await tx`insert into user_event ${tx(attendees, "event_id", "user_id")}`;

    return { users: users.length, events: events.length, attendees: attendees.length };
  });

  console.log(`Seeded ${counts.users} users, ${counts.events} events, and ${counts.attendees} attendee links.`);
} finally {
  await sql.end();
}
