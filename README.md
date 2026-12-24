# Bayana Café Bar

A specialty coffee workshop website built with Next.js 16, Payload CMS 3 and PostgreSQL.

## Brand and content
Bayana Café Bar is a fictional specialty coffee café in Ghent, founded in 2018 by Luuk Peeters. The site introduces three workshop experiences:

- Manual Brewing — an introduction to four manual brewing methods.
- World of Drip Coffee — V60 and other pour-over methods.
- Coffee Cupping — tasting coffees from Africa, Asia and Central and South America.

The site includes a workshop catalogue, dated workshop sessions, one-person reservations, instructor profiles, a searchable/topic-filtered coffee journal, and About/Contact pages.

## Data model
Payload collections: `workshops`, `workshopSessions`, `bookings`, `instructors`, `blogPosts`, `topics`, `pages`, `media`, `users`, and `throttle`.

Relations:
- One instructor teaches many workshops.
- One workshop has many dated sessions.
- One session has many bookings; each booking reserves one place.
- Blog posts and topics are many-to-many.

The `bookings.name` text field is intentionally retained for the course check. `src/course-check.config.ts` points to `bookings.name`.

## Local development
Requires Node.js 22.x and npm.

```bash
npm ci
cp .env.example .env.local
# Fill PAYLOAD_SECRET, DATABASE_URL and first-admin credentials in .env.local
npm run generate
npm run typecheck
npm run lint
npm test
```

Database migrations and seed commands must only be run after the migration has been reviewed against a disposable, empty test database:

```bash
npm run migrate
npm run seed
npm run dev
```

Never commit `.env.local`. Do not run the Bayana migration against a database whose existing Campus Cycle records must be retained: the migration removes the old clinic/time-slot/repair/member tables and legacy bookings.

## Current project status
See `LEES-MIJ-EERST.md` and `STAP-VOOR-STAP-VOOR-JOU.txt`. This project copy contains the Bayana conversion work, but the latest environment could not complete dependency installation, type generation, lint, automated tests or database migration validation. Do not treat it as a production release until those checks have passed.
