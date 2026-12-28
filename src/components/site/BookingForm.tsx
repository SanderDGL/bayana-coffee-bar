'use client'

// What this is: the workshop's booking form: choose a session, give your name and an e-mail address, add a
// note if you like, and press "Book my place". It runs in the browser ('use client'), so it can show
// "Saving your booking…" while the server works and point at the problems when a booking was not
// saved. The checks and the save happen on the server: src/tasks/book-slot/ (see its README.md).
//
// What happens when the user presses the button:
//   - the button says "Saving your booking…" and cannot be pressed again until the answer is back;
//   - saved: the server opens the confirmation page;
//   - not saved: the form comes back with everything the user typed, a box at the top that says what
//     went wrong (the keyboard focus moves to it), and a message under each field with a problem;
//   - no answer at all (the connection dropped): the form stays as it was and says it cannot tell
//     whether the booking was saved. Sending it again is safe: it is never booked twice.
//
// The box that says what went wrong is BookingProblem.tsx, the button BookingSubmitButton.tsx.
//
// What to change for your own site: the labels and the words. Keep the hidden fields and the notice.
import { unstable_rethrow } from 'next/navigation'
import { useActionState, useEffect, useRef } from 'react'
import { BookingProblem } from '@/components/site/BookingProblem'
import { BookingSubmitButton } from '@/components/site/BookingSubmitButton'
import { FieldError } from '@/components/site/FieldError'
import { Notice } from '@/components/site/Notice'
import { SessionPicker, type SessionChoice } from '@/components/site/SessionPicker'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { MADE_UP_DATA_NOTICE, PAYMENT_NOTICE } from '@/content/campus-cycle'
import type { BookingField, BookingResult, BookingValues } from '@/tasks/book-slot/createBooking'
import { saveBooking } from '@/tasks/book-slot/saveBooking'
import { typedValues } from '@/tasks/book-slot/typedValues'

type BookingFormProps = {
  // The workshop's slug: the server checks that the chosen session belongs to this workshop.
  workshop: string
  sessions: SessionChoice[]
  // A random code the workshop page makes for this one form (see requestId in src/collections/Bookings.ts).
  requestId: string
}

const EMPTY: BookingValues = { workshopSession: '', firstName: '', lastName: '', email: '', note: '' }

/**
 * Sends the form to the server (saveBooking). When the server cannot be reached at all (the
 * connection dropped, or the answer got lost), the call fails: instead of an error page, the form
 * then gets a "lost" answer and keeps everything the user typed, and the same requestId. If the
 * booking was in fact saved, sending it again returns that same booking (createBooking.ts, step 3).
 */
async function sendBooking(previous: BookingResult | null, formData: FormData): Promise<BookingResult> {
  try {
    return await saveBooking(previous, formData)
  } catch (error) {
    // Opening the confirmation page after a save also arrives here, as a special "redirect" error.
    // unstable_rethrow passes those on to Next.js, so the confirmation page still opens.
    unstable_rethrow(error)
    // For the developer: the browser's console says why the request was lost.
    console.error('The booking request got no answer:', error)
    return { ok: false, lost: true, message: 'The server could not be reached.', values: typedValues(formData) }
  }
}

export function BookingForm({ workshop, sessions, requestId }: BookingFormProps) {
  // state: null at first, then the answer of the last send (only failures come back: a saved booking
  // opens the confirmation page instead).
  const [state, formAction] = useActionState(sendBooking, null)
  const failed = state && !state.ok ? state : null
  const values = failed?.values ?? EMPTY
  const errors: Partial<Record<BookingField, string>> = failed?.errors ?? {}

  // After a failed send, move the keyboard focus to the box at the top: a screen reader reads it out,
  // and the next Tab reaches the first link in it.
  const summary = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (failed) summary.current?.focus()
  }, [failed])

  // aria-invalid and aria-describedby link a field to its error message (FieldError), so a screen
  // reader reads the message with the field's label.
  const problem = (field: BookingField) =>
    errors[field] ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {}

  return (
    // noValidate: the server checks every field and explains each problem in words, the same way in
    // every browser, instead of the browser's own small pop-ups.
    <form action={formAction} noValidate className="grid gap-6">
      {failed && (
        <div ref={summary} tabIndex={-1} className="rounded-frame">
          <BookingProblem result={failed} />
        </div>
      )}

      {/* Not shown: which workshop this is, and the form's random code. */}
      <input type="hidden" name="workshop" value={workshop} />
      <input type="hidden" name="requestId" value={requestId} />

      <SessionPicker sessions={sessions} selected={values.workshopSession} error={errors.workshopSession} />

      <div className="grid gap-2">
        <Label htmlFor="firstName">
          First name <span className="font-normal text-ink-soft">(required)</span>
        </Label>
        {/* scroll-mt-16: a link from the error box scrolls the field into view with its label above. */}
        <Input id="firstName" name="firstName" autoComplete="given-name" required maxLength={80} defaultValue={values.firstName} className="scroll-mt-16" {...problem('firstName')} />
        {errors.firstName && <FieldError id="firstName-error">{errors.firstName}</FieldError>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="lastName">
          Last name <span className="font-normal text-ink-soft">(required)</span>
        </Label>
        <Input id="lastName" name="lastName" autoComplete="family-name" required maxLength={80} defaultValue={values.lastName} className="scroll-mt-16" {...problem('lastName')} />
        {errors.lastName && <FieldError id="lastName-error">{errors.lastName}</FieldError>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="email">
          E-mail address <span className="font-normal text-ink-soft">(required)</span>
        </Label>
        <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={values.email} className="scroll-mt-16" {...problem('email')} />
        {errors.email && <FieldError id="email-error">{errors.email}</FieldError>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="note">
          Note <span className="font-normal text-ink-soft">(optional)</span>
        </Label>
        <p id="note-hint" className="text-ink-soft">For example, which coffee you like to drink. At most 500 characters.</p>
        <Textarea
          id="note"
          name="note"
          defaultValue={values.note}
          className="scroll-mt-28"
          {...problem('note')}
          aria-describedby={errors.note ? 'note-hint note-error' : 'note-hint'}
        />
        {errors.note && <FieldError id="note-error">{errors.note}</FieldError>}
      </div>

      {/* The trap field: name="extra" is TRAP_FIELD in src/tasks/book-slot/guards.ts (keep the two the
          same). People never see it, a screen reader skips it (aria-hidden) and Tab never reaches it
          (tabIndex -1); a program that fills in every field fills this one, and its booking is not
          saved. It sits off the screen rather than display:none, because some programs skip fields
          that are switched off that way. After a failed send it is empty again. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="extra">Leave this field empty</label>
        <input id="extra" name="extra" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <Notice>
                <p className="font-semibold">{PAYMENT_NOTICE}</p>
        <p>{MADE_UP_DATA_NOTICE}</p>
      </Notice>

      <BookingSubmitButton />
    </form>
  )
}
