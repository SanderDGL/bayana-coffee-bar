import { APIError, ValidationError, type Payload } from 'payload'
import type { Booking } from '@/payload-types'
import { SESSION_GONE_MESSAGE } from '@/collections/Bookings'
import { FULL_MESSAGE } from './capacity'
import { allowRequest, BOOKING_LIMIT, isTrapFilled } from './guards'

export type BookingValues = { workshopSession: string; firstName: string; lastName: string; email: string; note: string }
export type BookingField = keyof BookingValues
export type BookingResult =
  | { ok: true; bookingId: number }
  | { ok: false; message: string; field?: BookingField; errors?: Partial<Record<BookingField, string>>; values: BookingValues; lost?: true }
export type BookingContext = { payload: Payload; ip: string; now: Date; workshopSlug?: string }

export const NOT_SAVED_MESSAGE = 'Your booking was not saved. Please try again.'
export const TOO_MANY_MESSAGE = 'Too many bookings from this device. Try again in an hour.'
export const SERVER_PROBLEM_MESSAGE = 'Your booking was not saved because of a problem on our side. Please try again in a minute.'
export const FORM_USED_MESSAGE = 'This form already saved a booking. Reload the page to make another booking.'
export { SESSION_GONE_MESSAGE }
export const STARTED_MESSAGE = 'This session has already started. Choose another session.'

const read = (formData: FormData, name: string) => {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

export function readValues(formData: FormData): BookingValues {
  return {
    workshopSession: read(formData, 'workshopSession'),
    firstName: read(formData, 'firstName'),
    lastName: read(formData, 'lastName'),
    email: read(formData, 'email'),
    note: read(formData, 'note'),
  }
}

const EMAIL = /^(?!.*\.\.)[\w!#$%&'*+/=?^`{|}~-](?:[\w!#$%&'*+/=?^`{|}~.-]*[\w!#$%&'*+/=?^`{|}~-])?@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i
const EMAIL_MESSAGE = 'Vul een geldig e-mailadres in.'

async function check(values: BookingValues, { payload, now, workshopSlug }: BookingContext) {
  const errors: Partial<Record<BookingField, string>> = {}
  const id = Number(values.workshopSession)
  if (!values.workshopSession || !Number.isInteger(id) || id <= 0) {
    errors.workshopSession = 'Kies een workshopmoment.'
  } else {
    const session = await payload.findByID({ collection: 'workshopSessions', id, depth: 0, overrideAccess: true, disableErrors: true })
    if (!session) errors.workshopSession = SESSION_GONE_MESSAGE
    else if (new Date(session.startsAt) <= now) errors.workshopSession = STARTED_MESSAGE
    else if (workshopSlug) {
      // A crafted request must not be able to book a session belonging to another workshop and
      // then receive a confirmation URL for the workshop shown in the form.
      const linkedWorkshopId = typeof session.workshop === 'number' ? session.workshop : session.workshop.id
      const linkedWorkshop = await payload.findByID({ collection: 'workshops', id: linkedWorkshopId, depth: 0, overrideAccess: true, disableErrors: true })
      if (!linkedWorkshop || linkedWorkshop.slug !== workshopSlug) {
        errors.workshopSession = 'Kies een workshopmoment van deze workshop.'
      }
    }
  }
  if (!values.firstName) errors.firstName = 'Vul je voornaam in.'
  else if (values.firstName.length > 80) errors.firstName = 'Je voornaam mag maximaal 80 tekens bevatten.'
  if (!values.lastName) errors.lastName = 'Vul je familienaam in.'
  else if (values.lastName.length > 80) errors.lastName = 'Je familienaam mag maximaal 80 tekens bevatten.'
  if (!values.email) errors.email = 'Vul je e-mailadres in.'
  else if (values.email.length > 254 || !EMAIL.test(values.email)) errors.email = EMAIL_MESSAGE
  if (values.note.length > 500) errors.note = 'Je opmerking mag maximaal 500 tekens bevatten.'
  return errors
}

function fieldProblems(errors: Partial<Record<BookingField, string>>, values: BookingValues): BookingResult {
  const fields = Object.keys(errors) as BookingField[]
  return { ok: false, message: fields.length === 1 ? 'Controleer het aangeduide veld.' : 'Controleer de aangeduide velden.', field: fields[0], errors, values }
}

async function savedEarlier(payload: Payload, requestId?: string): Promise<Booking | undefined> {
  if (!requestId) return undefined
  const found = await payload.find({ collection: 'bookings', where: { requestId: { equals: requestId } }, depth: 0, limit: 1, overrideAccess: true })
  return found.docs[0]
}

function requestIdFrom(formData: FormData) {
  const value = read(formData, 'requestId')
  return /^[A-Za-z0-9-]{8,64}$/.test(value) ? value : undefined
}

function sameBooking(earlier: Booking, values: BookingValues): BookingResult {
  if (Number(earlier.workshopSession) === Number(values.workshopSession) && earlier.email === values.email) return { ok: true, bookingId: earlier.id }
  return { ok: false, message: FORM_USED_MESSAGE, values }
}

export async function createBooking(formData: FormData, context: BookingContext): Promise<BookingResult> {
  const values = readValues(formData)
  try {
    if (isTrapFilled(formData)) return { ok: false, message: NOT_SAVED_MESSAGE, values }
    const errors = await check(values, context)
    if (Object.keys(errors).length) return fieldProblems(errors, values)

    const requestId = requestIdFrom(formData)
    const earlier = await savedEarlier(context.payload, requestId)
    if (earlier) return sameBooking(earlier, values)
    if (!(await allowRequest(context.ip, BOOKING_LIMIT.requests, BOOKING_LIMIT.minutes, { payload: context.payload, now: context.now }))) {
      return { ok: false, message: TOO_MANY_MESSAGE, values }
    }

    try {
      const booking = await context.payload.create({
        collection: 'bookings',
        data: {
          workshopSession: Number(values.workshopSession),
          firstName: values.firstName,
          lastName: values.lastName,
          name: `${values.firstName} ${values.lastName}`.trim(),
          email: values.email,
          note: values.note || undefined,
          requestId,
        },
        overrideAccess: true,
      })
      return { ok: true, bookingId: booking.id }
    } catch (error) {
      const duplicate = await savedEarlier(context.payload, requestId)
      if (duplicate) return sameBooking(duplicate, values)
      if (error instanceof APIError && [FULL_MESSAGE, SESSION_GONE_MESSAGE].includes(error.message)) {
        return { ok: false, message: error.message, field: 'workshopSession', errors: { workshopSession: error.message }, values: { ...values, workshopSession: '' } }
      }
      if (error instanceof ValidationError && error.data.errors.some((problem) => problem.path === 'email')) return fieldProblems({ email: EMAIL_MESSAGE }, values)
      throw error
    }
  } catch (error) {
    context.payload.logger.error({ err: error }, 'A workshop booking could not be saved')
    return { ok: false, message: SERVER_PROBLEM_MESSAGE, values }
  }
}
