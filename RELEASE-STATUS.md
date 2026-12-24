# Bayana Café Bar — release status

## Implemented in this project copy
- Replaced the shared Campus Cycle brand/content module with `src/content/bayana.ts`.
- Defined the six agreed content collections: Workshops, WorkshopSessions, Bookings, Instructors, BlogPosts and Topics (plus Pages, Media, Users and Throttle as supporting collections).
- Removed old clinic, time-slot, repair and member collections from the active Payload configuration and removed the corresponding public routes/account pages.
- Reworked workshop fields around the workshop experience: instructor, level, price, summary, duration, location, recommended audience, learning outcomes, description and topics.
- Kept workshop dates and capacity in WorkshopSessions.
- Kept `bookings.name` and `src/course-check.config.ts` pointed at `bookings.name`.
- Kept the server-side booking validation, workshop/session relationship check, duplicate-request protection, capacity check and signed confirmation route.
- Replaced the hardcoded blog with Payload-backed articles, text search and topic filtering.
- Reworked seed content for Bayana pages, topics, instructor, three workshops, three demo sessions and three blog articles.
- Updated browser-check paths and the booking form's fictional-project notice.
- Added `20261223_230000_bayana_model` to the migration registry.

## Checks actually performed in this work session
| Check | Result | Notes |
|---|---|---|
| TypeScript/TSX syntax parse | PASS | 96 source files parsed; no syntax diagnostics. This is not a full typecheck. |
| Relative imports in `src/` | PASS | Checked local relative import targets. |
| `checks/checks.json` parse | PASS | Valid JSON. |
| `npm ci` | BLOCKED | Installation timed out in this environment; offline cache did not contain all packages. |
| `npm run generate` | NOT RUN | Payload dependencies were unavailable. |
| `npm run typecheck` | BLOCKED | Missing installed type packages; global tsc could not resolve app dependencies. |
| `npm run lint` | NOT RUN | ESLint dependencies unavailable. |
| `npm test` | NOT RUN | Vitest/Payload/PGlite dependencies unavailable. |
| Database migration | NOT RUN | The migration SQL has not been validated against PostgreSQL/PGlite. |
| Browser/e2e checks | NOT RUN | Next/Playwright dependencies and running database were unavailable. |

## Release blockers
1. Run a complete `npm ci` in an environment with access to the npm registry.
2. Run `npm run generate` and commit the regenerated `src/payload-types.ts`.
3. Run full TypeScript, lint and unit/site tests; resolve every error.
4. Validate the Bayana migration on a fresh disposable local database. The migration is destructive to the old demo tables and old bookings; never run it against data that must be retained.
5. Run seed and confirm all collections and relations in `/admin`.
6. Run a real browser booking, a full-capacity rejection, duplicate-request handling and `/api/course-check?include=team` verification.
7. Only then call the project a final release and consider GitHub/Vercel deployment.

## Course-check contract
`src/course-check.config.ts` deliberately keeps:

```ts
export const courseCheckConfig: CourseCheckConfig = {
  transactional: {
    collection: 'bookings',
    nameField: 'name',
  },
}
```

The booking creation code writes `name` as the attendee's first and last name. The course check's team section searches this field for the supplied code.
