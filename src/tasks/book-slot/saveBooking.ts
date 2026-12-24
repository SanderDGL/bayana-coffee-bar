'use server'

// The booking form's server function: what runs on the server when a user presses "Book my place".
// 'use server' at the top lets the form (BookingForm.tsx, which runs in the browser) call it. Every
// function this file exports can be called that way, so it exports only this one.
//
// It does three things: it finds the device's address (for the rate limit); it lets createBooking.ts check and save the booking;
// and then it either opens the confirmation page or hands the problem back to the form.
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { FULL_MESSAGE } from './capacity'
import { createBooking, SESSION_GONE_MESSAGE, STARTED_MESSAGE, type BookingResult } from './createBooking'
import { clientKey } from './guards'
import { bookingRef } from './receipt'

export async function saveBooking(_previous: BookingResult | null, formData: FormData): Promise<BookingResult> {
  const payload = await getPayload({ config })
  const requestHeaders = await headers()
  const result = await createBooking(formData, { payload, ip: clientKey(requestHeaders), now: new Date() })
  const workshop = String(formData.get('workshop') ?? '')
  if (!result.ok) {
    // The chosen session filled up (someone else just took the last place), was deleted, or has started
    // since the page was shown: read the workshop page again, so the form comes back with every session as
    // it is now ("Full", or gone from the list). Only for a workshop that exists: the slug comes from the
    // form, and anyone can change what a form sends.
    const sessionChanged =
      result.message === FULL_MESSAGE || result.message === SESSION_GONE_MESSAGE || result.errors?.workshopSession === STARTED_MESSAGE
    if (sessionChanged && (await payload.count({ collection: 'workshops', where: { slug: { equals: workshop } } })).totalDocs > 0) {
      revalidatePath(`/workshops/${encodeURIComponent(workshop)}`)
    }
    return result
  }

  // Saved. The confirmation page's address carries the booking's number with a signature
  // (receipt.ts), so the page can show this booking, and only this one.
  redirect(`/workshops/${encodeURIComponent(workshop)}/booked?ref=${bookingRef(result.bookingId)}`)
}
