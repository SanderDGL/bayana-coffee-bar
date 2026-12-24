# Bayana technical migration – progress

This working copy is being migrated in stages. Do not copy it over the original GitHub project until the booking flow, generated Payload types, database migrations and automated checks have all been verified.

## Added in this stage

- `Instructors`: instructor name, slug, photo and biography.
- `WorkshopSessions`: dated occurrences of a workshop, with start/end time and capacity.
- `BlogPosts`: articles with title, slug, excerpt, rich-text content, image, author text, publication date and topic relationships.
- `Topics`: now also exposes the reverse `blogPosts` join. The old `workshops` join is temporarily retained because the starter workshop finder still uses it.
- `payload.config.ts`: registers `BlogPosts`.

## Not yet migrated

- The public booking form and confirmation route still use `clinics` and `timeSlots`.
- `Bookings` still has its original required `timeSlot` relation. The new `workshopSession` relation is not yet the active booking relation.
- Capacity checks, row locking, account pages and course-check integration still need a coordinated migration.
- `payload-types.ts` and database migrations must be regenerated/created after the collection model is finalized.

## Safety

Keep the original repository unchanged. This branch/work copy is an intermediate development artifact, not ready for deployment or database migration.
