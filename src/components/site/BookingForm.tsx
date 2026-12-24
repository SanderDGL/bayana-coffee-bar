'use client'

import { unstable_rethrow } from 'next/navigation'
import { useActionState, useEffect, useRef } from 'react'
import { BookingProblem } from '@/components/site/BookingProblem'
import { MADE_UP_DATA_NOTICE } from '@/content/bayana'
import { BookingSubmitButton } from '@/components/site/BookingSubmitButton'
import { FieldError } from '@/components/site/FieldError'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { BookingField, BookingResult, BookingValues } from '@/tasks/book-slot/createBooking'
import { saveBooking } from '@/tasks/book-slot/saveBooking'
import { typedValues } from '@/tasks/book-slot/typedValues'

type SessionChoice = { id: number; startsAt: string; endsAt: string; capacity: number }
type BookingFormProps = { workshop: string; sessions: SessionChoice[]; requestId: string }
const EMPTY: BookingValues = { workshopSession: '', firstName: '', lastName: '', email: '', note: '' }

async function sendBooking(previous: BookingResult | null, formData: FormData): Promise<BookingResult> {
  try {
    return await saveBooking(previous, formData)
  } catch (error) {
    unstable_rethrow(error)
    console.error('The workshop booking request got no answer:', error)
    return { ok: false, lost: true, message: 'De server kon niet worden bereikt. Je boeking is mogelijk wel aangekomen. Probeer opnieuw; dubbele boekingen worden voorkomen.', values: typedValues(formData) }
  }
}

const dateTime = (value: string) => new Intl.DateTimeFormat('nl-BE', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(value))

export function BookingForm({ workshop, sessions, requestId }: BookingFormProps) {
  const [state, formAction] = useActionState(sendBooking, null)
  const failed = state && !state.ok ? state : null
  const values = failed?.values ?? EMPTY
  const errors: Partial<Record<BookingField, string>> = failed?.errors ?? {}
  const summary = useRef<HTMLDivElement>(null)
  useEffect(() => { if (failed) summary.current?.focus() }, [failed])
  const problem = (field: BookingField) => errors[field] ? { 'aria-invalid': true as const, 'aria-describedby': `${field}-error` } : {}

  if (!sessions.length) return <p className="text-ink-soft">Er zijn momenteel geen toekomstige workshopmomenten beschikbaar. Kom later nog eens kijken.</p>

  return (
    <form action={formAction} noValidate className="grid gap-5">
      {failed && <div ref={summary} tabIndex={-1} className="rounded-frame"><BookingProblem result={failed} /></div>}
      <input type="hidden" name="workshop" value={workshop} />
      <input type="hidden" name="requestId" value={requestId} />
      <p className="rounded-control bg-yellow-tint p-3 text-sm">{MADE_UP_DATA_NOTICE}</p>
      <div className="grid gap-2">
        <Label htmlFor="workshopSession">Kies je workshopmoment</Label>
        <select id="workshopSession" name="workshopSession" required defaultValue={values.workshopSession} className="min-h-12 rounded-lg border border-line bg-white px-3 text-ink" {...problem('workshopSession')}>
          <option value="">Selecteer een datum</option>
          {sessions.map((session) => <option key={session.id} value={session.id}>{dateTime(session.startsAt)} · tot {new Intl.DateTimeFormat('nl-BE', { timeStyle: 'short' }).format(new Date(session.endsAt))} · {session.capacity} plaatsen</option>)}
        </select>
        {errors.workshopSession && <FieldError id="workshopSession-error">{errors.workshopSession}</FieldError>}
      </div>
      <div className="grid gap-2"><Label htmlFor="firstName">Voornaam</Label><Input id="firstName" name="firstName" autoComplete="given-name" required defaultValue={values.firstName} {...problem('firstName')} />{errors.firstName && <FieldError id="firstName-error">{errors.firstName}</FieldError>}</div>
      <div className="grid gap-2"><Label htmlFor="lastName">Familienaam</Label><Input id="lastName" name="lastName" autoComplete="family-name" required defaultValue={values.lastName} {...problem('lastName')} />{errors.lastName && <FieldError id="lastName-error">{errors.lastName}</FieldError>}</div>
      <div className="grid gap-2"><Label htmlFor="email">E-mailadres</Label><Input id="email" name="email" type="email" autoComplete="email" required defaultValue={values.email} {...problem('email')} />{errors.email && <FieldError id="email-error">{errors.email}</FieldError>}</div>
      <div className="grid gap-2"><Label htmlFor="note">Opmerking (optioneel)</Label><Textarea id="note" name="note" maxLength={500} defaultValue={values.note} {...problem('note')} />{errors.note && <FieldError id="note-error">{errors.note}</FieldError>}</div>
      <div className="absolute -left-[10000px]" aria-hidden="true"><label htmlFor="extra">Leave this field empty</label><input id="extra" name="extra" tabIndex={-1} autoComplete="off" /></div>
      <BookingSubmitButton />
    </form>
  )
}
