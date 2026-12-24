// One workshop's page, /workshops/<slug>: our primary user task, "book a workshop". It shows what the
// workshop is about, who it is for and who gives it, and the booking form with the coming sessions and
// their places left. The checks and the save are in src/tasks/book-slot/ (see its README.md).
//
// Bookings are private: this page reads only HOW MANY bookings each session has, never a name or an
// e-mail address.
import { randomUUID } from 'node:crypto'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { BookingForm } from '@/components/site/BookingForm'
import { Notice } from '@/components/site/Notice'
import { PageTitle } from '@/components/site/PageTitle'
import { ParentLink } from '@/components/site/ParentLink'
import { TopicList } from '@/components/site/TopicList'
import { formatPrice, formatSession, imageFrom, levelLabel } from '@/lib/format'
import config from '@/payload.config'
import { filterQuery, parseFilters, type SearchParams } from '@/tasks/find-workshop/filters'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> }

// cache(): the page and its browser-tab title ask for the same record once per visit.
const findWorkshop = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  // depth 2 also fetches the instructor's photo.
  const found = await payload.find({ collection: 'workshops', where: { slug: { equals: slug } }, depth: 2, limit: 1, joins: false })
  return found.docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const workshop = await findWorkshop((await params).slug)
  return workshop ? { title: workshop.title, description: workshop.summary } : {}
}

export default async function WorkshopPage({ params, searchParams }: Props) {
  const workshop = await findWorkshop((await params).slug)
  // No workshop with this slug: the "not found" page, which explains and offers a way on.
  if (!workshop) notFound()
  const payload = await getPayload({ config })

  // The sessions that have not started yet, earliest first.
  const upcoming = await payload.find({
    collection: 'workshopSessions',
    where: { workshop: { equals: workshop.id }, startsAt: { greater_than: new Date().toISOString() } },
    sort: 'startsAt',
    depth: 0,
    limit: 100,
    joins: false,
  })
  // The bookings of those sessions, in one question to the database. Bookings are private, so this
  // server code reads them with overrideAccess: true, and `select` fetches only which session each one
  // is for: never a name or an e-mail address. (No sessions: nothing to ask.)
  const booked = upcoming.docs.length === 0 ? { docs: [] } : await payload.find({
    collection: 'bookings',
    where: { workshopSession: { in: upcoming.docs.map((session) => session.id) } },
    select: { workshopSession: true },
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })
  // How many bookings each session has: session id -> number of bookings.
  const taken = new Map<number, number>()
  for (const booking of booked.docs) {
    const id = booking.workshopSession as number
    taken.set(id, (taken.get(id) ?? 0) + 1)
  }
  const sessions = upcoming.docs.map((session) => ({
    id: session.id,
    label: formatSession(session.startsAt, session.endsAt),
    placesLeft: Math.max(0, session.capacity - (taken.get(session.id) ?? 0)),
  }))
  const allFull = sessions.length > 0 && sessions.every((session) => session.placesLeft === 0)

  const instructor = typeof workshop.instructor === 'object' ? workshop.instructor : null
  const photo = imageFrom(instructor?.photo)
  // The Back link returns to the same filtered list the user came from.
  const back = `/workshops${filterQuery(parseFilters(await searchParams))}`

  return (
    <article className="pb-6">
      <ParentLink href={back} label="Workshops" current={workshop.title} />
      <PageTitle title={workshop.title} intro={workshop.summary} image={imageFrom(workshop.image)} imageAccent="forest" tone="forest" className="mt-3 sm:mt-4" />

      <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        {/* First in the page (a phone shows it first), on the right on wide screens. */}
        <section aria-labelledby="facts" className="framed grid gap-4 p-6 offset-forest lg:col-start-2 lg:row-start-1">
          <h2 id="facts" className="text-xl">At a glance</h2>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
            <dt className="text-ink-soft">Price</dt>
            <dd className="font-semibold">{formatPrice(workshop.price)}</dd>
            <dt className="text-ink-soft">Length</dt>
            <dd className="font-semibold">{workshop.duration}</dd>
            <dt className="text-ink-soft">Level</dt>
            <dd className="font-semibold">{levelLabel(workshop.level)}</dd>
            <dt className="text-ink-soft">Place</dt>
            <dd className="min-w-0 font-semibold [overflow-wrap:anywhere]">{workshop.location}</dd>
          </dl>
          {instructor && (
            <div className="grid gap-2 border-t border-line pt-4">
              <h3 className="text-lg">Your instructor</h3>
              {photo && <Image src={photo.src} alt={photo.alt} width={96} height={96} className="size-24 rounded-full object-cover" />}
              <p className="font-semibold">{instructor.name}</p>
              <p>{instructor.biography}</p>
            </div>
          )}
        </section>

        <div className="grid content-start gap-block lg:col-start-1 lg:row-start-1">
          <section aria-labelledby="about" className="grid gap-3">
            <h2 id="about" className="text-2xl">About this workshop</h2>
            {workshop.description && (
              <div className="rich-text">
                <RichText data={workshop.description} disableContainer />
              </div>
            )}
          </section>

          {(workshop.learningOutcomes ?? []).length > 0 && (
            <section aria-labelledby="outcomes" className="grid gap-3">
              <h2 id="outcomes" className="text-2xl">What you will learn</h2>
              <ul className="grid list-disc gap-1 pl-5">
                {(workshop.learningOutcomes ?? []).map((item) => <li key={item.id}>{item.outcome}</li>)}
              </ul>
            </section>
          )}

          <section aria-labelledby="for-whom" className="grid gap-3">
            <h2 id="for-whom" className="text-2xl">Who it is for</h2>
            <p className="max-w-(--container-reading)">{workshop.recommendedFor}</p>
          </section>

          <TopicList topics={workshop.topics} />

          <section aria-labelledby="book" className="framed grid gap-5 p-5 offset-forest sm:p-8">
            <h2 id="book" className="text-2xl">Book your place</h2>
            {sessions.length === 0 ? (
              <Notice tone="warning" label="No sessions yet">
                <p>There are no coming sessions for this workshop yet. Check back soon.</p>
              </Notice>
            ) : allFull ? (
              <Notice tone="warning" label="Fully booked">
                <p className="font-semibold">Every session is full.</p>
                <p>Check this page again later: a place frees up when someone cancels.</p>
              </Notice>
            ) : (
              // requestId: a new random code for each form, so the same form sent twice saves one booking.
              <BookingForm workshop={workshop.slug} sessions={sessions} requestId={randomUUID()} />
            )}
          </section>
        </div>
      </div>
    </article>
  )
}
