# Bayana technical core — phase 1

This is an additive first step. The original clinic/time-slot implementation is intentionally retained so existing routes and course checks are not silently broken.

## Added

- `instructors`: instructor profile, photo, biography, and reverse workshop join.
- `workshopSessions`: dated occurrences of a workshop, start/end, capacity, optional location, and reverse booking join.
- `workshops.instructor`: optional relationship to one instructor.
- `bookings.workshopSession`: optional relationship to a Bayana session.
- Both new collections are registered in `payload.config.ts`.

## Deliberately not changed yet

- `bookings.timeSlot` remains required and the old booking flow still books clinic time slots.
- The current `checkPlaces` hook still counts `timeSlots.places`; it does not yet enforce `workshopSessions.capacity`.
- Old `clinics`, `timeSlots`, and `repairs` collections/routes remain registered while the front end is transitioned.
- The existing `topics` many-to-many still points to workshops. BlogPosts/Topics is a later schema step.

## Before using this against a database

This phase does not include a generated Payload migration or regenerated `payload-types.ts`. Install dependencies, run Payload type generation, inspect the generated migration, and apply it to a disposable/local database first. Do not deploy this intermediate phase to the live database yet.

Suggested local checks after `npm ci`:

1. `npm run generate`
2. `npm run typecheck`
3. `npm run lint`
4. Generate and review a migration with the project's migration workflow.
5. Run tests against a local database before deploying.

The next implementation step is to make `workshopSession` the required booking relationship and move the capacity/locking logic from `timeSlots.places` to `workshopSessions.capacity`, then update the booking form and confirmation route.
