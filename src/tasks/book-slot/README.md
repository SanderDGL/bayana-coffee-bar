# Our transactional task: book a workshop

A user opens a workshop, chooses a session that still has a place, gives a first name, a last name and
an e-mail address, and presses **Book my place**. The booking is saved, and the confirmation page says
so. A full session cannot be booked.

## Where it lives

| File | What it does |
|---|---|
| `src/app/(site)/workshops/[slug]/page.tsx` | The workshop's page: what it is about, and the booking form with the coming sessions and their places left |
| `src/app/(site)/workshops/[slug]/booked/page.tsx` | The confirmation page |
| `src/components/site/BookingForm.tsx` | The form and its fields |
| `src/components/site/SessionPicker.tsx` | "Choose a session": one radio button per session, with "2 places left", "1 place left" or "Full" |
| `src/components/site/BookingSubmitButton.tsx`, `src/components/site/BookingProblem.tsx` | The form's button, and the box that says what went wrong when the booking was not saved |
| `src/tasks/book-slot/typedValues.ts` | What the user typed, read from the form when no answer came back, so nothing is lost |
| `src/tasks/book-slot/saveBooking.ts` | The server function the form calls. It opens the confirmation page when the booking is saved |
| `src/tasks/book-slot/createBooking.ts` | The checks and the save, in order (see below). Only the fields it names are saved |
| `src/tasks/book-slot/guards.ts` | The trap field and the rate limit |
| `src/tasks/book-slot/capacity.ts`, `src/tasks/book-slot/places.ts` | The places rule: no booking in a full session, and which collections it looks at |
| `src/tasks/book-slot/receipt.ts` | The signature in the confirmation page's address |

## What happens when a user presses "Book my place"

`createBooking` checks, in this order, and stops at the first "no":

1. **The trap field.** The form has a field nobody sees. A program that fills in every field fills this
   one too. Nothing is saved, and the answer only says "Your booking was not saved. Please try again."
   A person whose browser filled it by accident can simply send the form again: it comes back empty.
2. **The fields.** A first and a last name (at most 80 characters each), an e-mail address in a form the database accepts,
   an optional note (at most 500 characters), and a session of this workshop that has not started
   yet. Every problem is listed at once, and everything the user typed comes back in the form.
3. **The same form twice.** Each form carries a random `requestId`. If the answer to a booking got
   lost and the user sends the form again, they get the same booking back: never a second one.
4. **The rate limit.** At most 5 bookings an hour from one device: "Too many bookings from this
   device. Try again in an hour." Only sends that got this far count, so typing mistakes never use it
   up. The device's address is never stored: only a hash of it (a code that cannot be turned back),
   kept for an hour. The address comes from the `x-forwarded-for` header. Vercel sets that header
   itself, so there it is the user's real address; on other hosting a program could send its own.
5. **The save, with the places rule.** `capacity.ts` locks the session, counts its bookings and refuses
   a full session with "This session is full. Choose another session." The lock makes two people who book the
   last place at the same moment wait for each other, so only one of them gets it. The form then
   comes back with no session chosen and every session's places as they are now.

When the server cannot be reached at all, the form says it cannot tell whether the booking was saved,
and keeps everything typed: sending it again is safe (step 3).

Only after the booking is saved does the user see the confirmation: "Your booking is saved. This is a
practice project: use made-up details; no one will contact you." Its address carries a signature, so a
changed or made-up link shows "We can't show this booking confirmation." and nothing else.

Bookings are private. The workshop page only counts them; it never shows a name or an e-mail address.

**While you test your own copy** you may book more than 5 times in an hour and get "Too many bookings
from this device." Wait an hour, or empty the `throttle` table in your laptop's (never the live)
database, with any Postgres tool: `delete from throttle;`. The rows only hold hashed addresses.
