import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { ButtonLink } from '@/components/site/ButtonLink'
import { Notice } from '@/components/site/Notice'
import { PageTitle } from '@/components/site/PageTitle'
import config from '@/payload.config'
import { bookingIdFromRef } from '@/tasks/book-slot/receipt'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Reservatie bevestigd', robots: { index: false } }
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }
const formatDate = (value: string) => new Intl.DateTimeFormat('nl-BE', { dateStyle: 'full', timeStyle: 'short' }).format(new Date(value))

export default async function BookedPage({ params, searchParams }: Props) {
  const { slug } = await params
  const payload = await getPayload({ config })
  const workshop = (await payload.find({ collection: 'workshops', where: { slug: { equals: slug } }, depth: 0, limit: 1 })).docs[0]
  if (!workshop) notFound()
  const id = bookingIdFromRef((await searchParams).ref)
  const booking = id === null ? null : await payload.findByID({ collection: 'bookings', id, depth: 0, select: { workshopSession: true }, overrideAccess: true, disableErrors: true })
  const sessionId = typeof booking?.workshopSession === 'number' ? booking.workshopSession : null
  const session = sessionId === null ? null : await payload.findByID({ collection: 'workshopSessions', id: sessionId, depth: 0, overrideAccess: true, disableErrors: true })
  const linkedWorkshop = session && (typeof session.workshop === 'number' ? session.workshop : session.workshop.id)
  const confirmed = Boolean(session && linkedWorkshop === workshop.id)
  if (!confirmed || !session) {
    return <div className="pb-8"><PageTitle title="Reservatie" tone="yellow" /><Notice tone="warning" label="Niet bevestigd" className="max-w-3xl"><p>We kunnen deze reservatie niet bevestigen. De link is mogelijk onvolledig of verlopen.</p><ButtonLink href={`/workshops/${workshop.slug}`} variant="secondary" className="mt-3 w-fit">Terug naar de workshop</ButtonLink></Notice></div>
  }
  return (
    <div className="grid gap-block pb-8">
      <PageTitle title="Je plaats is gereserveerd" intro="Bedankt voor je inschrijving bij Bayana Café Bar." />
      <div className="grid max-w-3xl gap-5">
        <Notice tone="success" label="Reservatie bevestigd" role="status"><p className="font-semibold">Je reservatie is goed ontvangen. We kijken ernaar uit je te verwelkomen!</p><p>Er werd geen online betaling uitgevoerd.</p></Notice>
        <section className="framed grid gap-3 p-6 offset-mint"><h2 className="text-xl">Jouw workshop</h2><dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2"><dt className="text-ink-soft">Workshop</dt><dd className="font-semibold">{workshop.title}</dd><dt className="text-ink-soft">Datum</dt><dd className="font-semibold">{formatDate(session.startsAt)}</dd><dt className="text-ink-soft">Einde</dt><dd className="font-semibold">{new Intl.DateTimeFormat('nl-BE', { timeStyle: 'short' }).format(new Date(session.endsAt))}</dd></dl></section>
        <div className="flex flex-wrap gap-3"><ButtonLink href={`/workshops/${workshop.slug}`} variant="secondary">Terug naar de workshop</ButtonLink><ButtonLink href="/" variant="quiet">Naar de startpagina</ButtonLink></div>
      </div>
    </div>
  )
}
