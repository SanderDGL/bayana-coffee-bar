'use server'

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
  const workshopSlug = String(formData.get('workshop') ?? '').trim()
  const result = await createBooking(formData, { payload, ip: clientKey(requestHeaders), now: new Date(), workshopSlug })
  if (!result.ok) {
    const sessionChanged = result.message === FULL_MESSAGE || result.message === SESSION_GONE_MESSAGE || result.errors?.workshopSession === STARTED_MESSAGE
    if (sessionChanged && workshopSlug) revalidatePath(`/workshops/${encodeURIComponent(workshopSlug)}`)
    return result
  }
  redirect(`/workshops/${encodeURIComponent(workshopSlug)}/booked?ref=${bookingRef(result.bookingId)}`)
}
