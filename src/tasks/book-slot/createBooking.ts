// Saving one booking from the workshop page's form: every check, then the save, then an answer the form
// can show. saveBooking.ts calls this and, when the booking is saved, opens the confirmation page.
//
// The checks, in this order:
//   1. the trap field (guards.ts): a program filled it in, so nothing is saved;
//   2. the fields themselves: a name, an e-mail address, an optional note, and a session of THIS
//      workshop that has not started yet;
//   3. the same form sent twice (a double click, or a retry after a lost answer) saves one booking;
//   4. the rate limit (guards.ts): at most 5 bookings an hour from one device. Only a send that got
//      this far counts, so typing mistakes never use it up;
//   5. the save, during which the places rule (capacity.ts) refuses a full session.
import { APIError, ValidationError, type Payload } from 'payload'
import type { Booking } from '@/payload-types'
import { SESSION_GONE_MESSAGE } from '@/collections/Bookings'
import { FULL_MESSAGE } from './capacity'
import { allowRequest, BOOKING_LIMIT, isTrapFilled } from './guards'

// The fields a user fills in, as text. On any failure they go back to the form, so nothing is lost.
export type BookingValues = { workshopSession: string; firstName: string; lastName: string; email: string; note: string }
export type BookingField = keyof BookingValues

export type BookingResult =
  | { ok: true; bookingId: number }
  | {
      ok: false
      // One sentence for the top of the form.
      message: string
      // The first field with a problem (the form links to it), and the problem of each field.
      field?: BookingField
      errors?: Partial<Record<BookingField, string>>
      values: BookingValues
      // Only set by the form itself (BookingForm.tsx) when the server could not be reached: the
      // booking may or may not have been saved.
      lost?: true
    }

// What createBooking needs from outside: the database (Payload), the device's address for the rate
// limit, and the current time (a test can pretend another one).
export type BookingContext = { payload: Payload; ip: string; now: Date }

export const NOT_SAVED_MESSAGE = 'Your booking was not saved. Please try again.'
export const TOO_MANY_MESSAGE = 'Too many bookings from this device. Try again in an hour.'
export const SERVER_PROBLEM_MESSAGE = 'Your booking was not saved because of a problem on our side. Please try again in a minute.'
export const FORM_USED_MESSAGE = 'This form already saved a booking. Reload the page to make another booking.'
// The bookings collection's own check says this when a session is deleted while someone is booking it
// (src/collections/Bookings.ts keeps the text).
export { SESSION_GONE_MESSAGE }
// The chosen time started while the user was filling in the form.
export const STARTED_MESSAGE = 'This session has already started. Choose a later session.'

// A field's text from the form, without spaces at either end ('' when it is missing).
function read(formData: FormData, name: string): string {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * What the user filled in, to give back to the form when the booking was not saved, so nothing is
 * lost. Only these fields are read; anything else the form carries (a made-up id, ...) is
 * ignored.
 */
function readValues(formData: FormData): BookingValues {
  return {
    workshopSession: read(formData, 'workshopSession'),
    firstName: read(formData, 'firstName'),
    lastName: read(formData, 'lastName'),
    email: read(formData, 'email'),
    note: read(formData, 'note'),
  }
}

// The form's hidden requestId: a random code the workshop page made for this one form. Anything that does
// not look like one is ignored (the booking is then saved without it).
function readRequestId(formData: FormData): string | undefined {
  const value = read(formData, 'requestId')
  return /^[A-Za-z0-9-]{8,64}$/.test(value) ? value : undefined
}

// The same e-mail check as Payload's own `email` field (node_modules/payload/dist/fields/validations.js,
// Payload 3.90.2), so an address this form accepts is never refused by the database afterwards. It
// allows name@example.com and first.last+tag@sub.example.be; it refuses spaces, two dots in a row
// (a..b@x.be, x@y..com), a one-letter ending (a@b.c) and letters such as ä in the domain.
const EMAIL =
  /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i
const EMAIL_MESSAGE = 'Enter your e-mail address in the right form, like name@example.com.'

/** Checks the fields; returns a message for each field with a problem (none: all is well). */
async function check(values: BookingValues, workshopSlug: string, { payload, now }: BookingContext) {
  const errors: Partial<Record<BookingField, string>> = {}

  // The session comes first, as it does in the form.
  const slotId = Number(values.workshopSession)
  if (!values.workshopSession) {
    errors.workshopSession = 'Choose a session.'
  } else {
    const workshop = (await payload.find({ collection: 'workshops', where: { slug: { equals: workshopSlug } }, depth: 0, limit: 1, joins: false })).docs[0]
    const session = Number.isInteger(slotId) && slotId > 0
      ? await payload.findByID({ collection: 'workshopSessions', id: slotId, depth: 0, joins: false, disableErrors: true })
      : null
    // depth: 0 gives the session's workshop as a plain id.
    if (!workshop || !session || session.workshop !== workshop.id) {
      errors.workshopSession = 'Choose one of the sessions on this page.'
    } else if (new Date(session.startsAt) <= now) {
      errors.workshopSession = STARTED_MESSAGE
    }
  }

  if (!values.firstName) errors.firstName = 'Enter your first name.'
  else if (values.firstName.length > 80) errors.firstName = 'Your first name can be at most 80 characters long.'

  if (!values.lastName) errors.lastName = 'Enter your last name.'
  else if (values.lastName.length > 80) errors.lastName = 'Your last name can be at most 80 characters long.'

  if (!values.email) errors.email = 'Enter your e-mail address.'
  else if (values.email.length > 254 || !EMAIL.test(values.email)) {
    errors.email = EMAIL_MESSAGE
  }

  if (values.note.length > 500) errors.note = 'The note can be at most 500 characters long.'

  return errors
}

// The answer for fields with problems: one sentence for the top of the form, and each field's message.
function fieldProblems(errors: Partial<Record<BookingField, string>>, values: BookingValues): BookingResult {
  const fields = Object.keys(errors) as BookingField[]
  const message = fields.length === 1
    ? 'Your booking was not saved. Check the field marked below.'
    : `Your booking was not saved. Check the ${fields.length} fields marked below.`
  return { ok: false, message, field: fields[0], errors, values }
}

// The booking this same form already saved, if any. Read with overrideAccess: true, because bookings
// are private: only this server code looks, and it never shows the booking's name or e-mail address.
async function savedEarlier(payload: Payload, requestId: string | undefined): Promise<Booking | undefined> {
  if (!requestId) return undefined
  const found = await payload.find({ collection: 'bookings', where: { requestId: { equals: requestId } }, depth: 0, limit: 1, overrideAccess: true })
  return found.docs[0]
}

// The answer for a form that was already saved: the same booking again, when it really is the same
// booking. A form re-used for another time or another e-mail address (for example after Back) is not.
function sameBooking(earlier: Booking, values: BookingValues): BookingResult {
  if (earlier.workshopSession === Number(values.workshopSession) && earlier.email === values.email) {
    return { ok: true, bookingId: earlier.id }
  }
  return { ok: false, message: FORM_USED_MESSAGE, values }
}

/** Checks and saves one booking from the workshop page's form. Never throws: every outcome is an answer. */
export async function createBooking(formData: FormData, context: BookingContext): Promise<BookingResult> {
  try {
    return await checkAndSave(formData, context)
  } catch (error) {
    // A problem on the server's side (for example the database cannot be reached). The details go to
    // the server's log, for whoever runs the site; the user reads that it went wrong and what to do,
    // and gets the form back with everything they typed.
    context.payload.logger.error({ err: error }, 'A booking could not be saved')
    return { ok: false, message: SERVER_PROBLEM_MESSAGE, values: readValues(formData) }
  }
}

async function checkAndSave(formData: FormData, context: BookingContext): Promise<BookingResult> {
  const { payload, ip } = context

  // Only these fields are read from the form (readValues, above), and only the ones in payload.create
  // below are saved, so nobody can set a field the form does not offer.
  const values = readValues(formData)
  const requestId = readRequestId(formData)
  // Which workshop's page the form is on, to check the session belongs to that workshop. Not saved.
  const workshopSlug = read(formData, 'workshop')

  // 1. The trap field. The message says only that the booking was not saved: a program that filled
  // the trap learns nothing about why.
  if (isTrapFilled(formData)) return { ok: false, message: NOT_SAVED_MESSAGE, values }

  // 2. The fields. These checks read the database (the workshop and the session) BEFORE the rate limit
  // below. That is the price of counting only sends that pass the checks, so typing mistakes never
  // use up the limit: a flood of invalid sends still costs these reads. The trap field (above) and
  // the hosting platform's own limits cover that.
  const errors = await check(values, workshopSlug, context)
  if (Object.keys(errors).length > 0) return fieldProblems(errors, values)

  // 3. This same form was saved before (the user sent it again after a lost answer): the same booking.
  // Before the rate limit, so sending it again never uses up the limit.
  const earlier = await savedEarlier(payload, requestId)
  if (earlier) return sameBooking(earlier, values)

  // 4. The rate limit. allowRequest counts first and then remembers this send, in two steps, so a few
  // sends at the very same moment can slip past the limit together. That is fine for a spam guard;
  // the places rule (below), which must be exact, uses a lock.
  if (!(await allowRequest(ip, BOOKING_LIMIT.requests, BOOKING_LIMIT.minutes, { payload, now: context.now }))) {
    return { ok: false, message: TOO_MANY_MESSAGE, values }
  }

  // 5. The save. overrideAccess: true, because nobody may create bookings through the API (see
  // src/collections/Bookings.ts): only this code, after the checks above. The places rule
  // (capacity.ts) still runs during the save.
  try {
    const booking = await payload.create({
      collection: 'bookings',
      data: {
        workshopSession: Number(values.workshopSession),
        firstName: values.firstName,
        lastName: values.lastName,
        // Made again from the two names when it is saved (src/collections/Bookings.ts).
        name: `${values.firstName} ${values.lastName}`,
        email: values.email,
        note: values.note || undefined,
        requestId,
      },
      overrideAccess: true,
    })
    return { ok: true, bookingId: booking.id }
  } catch (error) {
    // The same form, sent twice at the very same moment, may have been saved by the other copy: that
    // copy's booking is this user's booking. (The database refuses a second booking with the same
    // requestId, and the places rule may have found the session full because of that first copy.)
    const other = await savedEarlier(payload, requestId)
    if (other) return sameBooking(other, values)

    // The session was full (or deleted) by the time of the save. workshopSession: '' so that no session stays
    // chosen; saveBooking.ts refreshes the page, so the session then shows as Full.
    if (error instanceof APIError && (error.message === FULL_MESSAGE || error.message === SESSION_GONE_MESSAGE)) {
      return { ok: false, message: error.message, field: 'workshopSession', errors: { workshopSession: error.message }, values: { ...values, workshopSession: '' } }
    }
    // The database's own e-mail check refused the address (the check above should already have).
    if (error instanceof ValidationError && error.data.errors.some((problem) => problem.path === 'email')) {
      return fieldProblems({ email: EMAIL_MESSAGE }, values)
    }
    // Anything else: createBooking above answers with "a problem on our side".
    throw error
  }
}
