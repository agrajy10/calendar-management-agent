# Backend conventions

- Use Vercel AI SDK for model calls, including `@ai-sdk/openai` for OpenAI models.
- For LLM streaming endpoints, send AI SDK UI message streams. In Express, use `toUIMessageStream` with `pipeUIMessageStreamToResponse`.

## HTTP and conversation

- The ESM Express server in `src/server.js` serves `GET /health` and `POST /conversation`. It defaults to port 3000 and configures CORS for `http://localhost:3001`.
- `POST /conversation` accepts a text request with `message` and an optional `chatId`, or an approval decision with `chatId`, `approvalId`, and a boolean `approved`. Express Validator middleware checks the payload and the shared validation error handler returns HTTP 400.
- `src/conversation.js` streams OpenAI replies and calendar tool activity through Vercel AI SDK UI message streams. It stores model-message history in memory by `chatId`, allows one active stream per chat, and aborts the stream when the client disconnects. History resets on a backend restart.
- The backend finds the pending approval in the same chat's history, rejects unknown or already answered requests, and appends a `tool-approval-response` before resuming `streamText`. Deletion and saving an update require explicit approval through this payload.
- The system prompt in `prompts/calendar-manager.md` interprets unzoned input, relative dates, and day boundaries in India Standard Time (IST, Asia/Kolkata). Tool timestamps use ISO 8601 with `+05:30`, and the assistant labels times in its replies as IST.

## Calendar features

| Workflow | Current behavior |
| --- | --- |
| Search and lookup | `filterEvents` searches the full calendar by event ID, partial case-insensitive title, earliest start, latest end, and earliest creation time. `getEventById` returns an event if the acting user organizes or attends it. |
| Conflict checks | `checkEventConflicts` finds events that overlap a proposed window across the calendar, including events spanning either boundary. |
| Booking drafts | The assistant checks conflicts first, uses `getEventRequirements` to read fields and required flags from the database, and resolves attendees by name or email with `findEventAttendees`. The current booking prompt ends at the draft. The separate `createEvent` tool can insert an event and its attendee links in one transaction. |
| Updates | The assistant looks up the event and clarifies the target or changes as needed. `previewEventUpdate` prepares a structured preview for title, date or time, and attendee additions or removals. After approval, `updateEvent` applies the previewed changes to an event owned by the organizer, saves event and attendee changes in one transaction, and returns the updated event. |
| Deletion | The assistant searches first and asks the user to choose when several events match. After approval, `deleteEvent` removes an event owned by the organizer and its attendee links in one transaction. Declining skips deletion. |
| Structured results | Search, lookup, creation, and saved updates return the shared event shape from `src/calendar-event.js`. It contains an ID, title, description, start and end timestamps, and attendee names. |

The acting calendar user comes from `USER_ID`. Creating or updating an event requires at least one attendee other than the organizer.

## Data and development

- `src/db.js` uses Postgres.js with `DATABASE_URL`. The node-pg-migrate migration creates `users`, `events`, `user_event`, and `conversations` with UUID primary keys. Event and creation timestamps use `timestamptz`. Live chat history is held by the conversation handler.
- Run `npm run dev` for watch mode or `npm start` to start the server from `backend/`. The model and provider credentials come from `OPENAI_MODEL` and `OPENAI_API_KEY`.
- From `backend/`, use `npm run migrate -- up` to apply migrations with `DATABASE_URL` configured, `npm run migrate:create -- <name>` to create a migration, and `npm run seed` to seed data. The Faker script inserts four users and 24 events with attendee links over the next three weeks. Events run for 30 to 120 minutes, and the seed scheduler avoids overlapping slots and existing events.
- `promptfooconfig.yaml` provides a Promptfoo smoke test using the echo provider. Run it with `npx promptfoo eval` from `backend/`.
