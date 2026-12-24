# Bayana workshop bookings

A public visitor books one place on one dated `workshopSessions` record. The server validates the session, checks that it belongs to the workshop in the URL, checks capacity under a row lock, and creates one private `bookings` record.

The booking stores `workshopSession`, `firstName`, `lastName`, `name`, `email`, optional `note` and a unique `requestId`. `name` is deliberately retained as the full attendee name because `src/course-check.config.ts` uses it for the course's transactional check.

There is no online payment and no attendee account. Confirmation URLs are signed with `PAYLOAD_SECRET`; the confirmation page verifies that the session belongs to the workshop before showing the booking confirmation.
