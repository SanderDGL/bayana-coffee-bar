import { RichText } from '@payloadcms/richtext-lexical/react'
import Image from 'next/image'
import type { Metadata } from 'next'
import { randomUUID } from 'node:crypto'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { BookingForm } from '@/components/site/BookingForm'
import { PageTitle } from '@/components/site/PageTitle'
import { ParentLink } from '@/components/site/ParentLink'
import { TopicList } from '@/components/site/TopicList'
import { Badge } from '@/components/ui/badge'
import { formatPrice, imageFrom, levelLabel } from '@/lib/format'
import config from '@/payload.config'
import { filterQuery, parseFilters, type SearchParams } from '@/tasks/find-workshop/filters'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> }

const findWorkshop = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const found = await payload.find({ collection: 'workshops', where: { slug: { equals: slug } }, depth: 2, limit: 1 })
  return found.docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const workshop = await findWorkshop((await params).slug)
  return workshop ? { title: workshop.title, description: workshop.summary } : {}
}

export default async function WorkshopPage({ params, searchParams }: Props) {
  const slug = (await params).slug
  const workshop = await findWorkshop(slug)
  if (!workshop) notFound()
  const filters = parseFilters(await searchParams)
  const back = `/workshops${filterQuery(filters)}`
  const payload = await getPayload({ config })
  const now = new Date().toISOString()
  const sessionsResult = await payload.find({
    collection: 'workshopSessions',
    where: { and: [{ workshop: { equals: workshop.id } }, { startsAt: { greater_than: now } }] },
    sort: 'startsAt', depth: 0, limit: 50,
  })
  const booked = sessionsResult.docs.length
    ? await payload.find({ collection: 'bookings', where: { workshopSession: { in: sessionsResult.docs.map((session) => session.id) } }, depth: 0, limit: 1000, overrideAccess: true, select: { workshopSession: true } })
    : { docs: [] }
  const bookedBySession = new Map<number, number>()
  for (const booking of booked.docs) {
    const id = typeof booking.workshopSession === 'number' ? booking.workshopSession : booking.workshopSession.id
    bookedBySession.set(id, (bookedBySession.get(id) ?? 0) + 1)
  }
  const sessions = sessionsResult.docs.map((session) => ({
    id: session.id,
    startsAt: session.startsAt,
    endsAt: session.endsAt,
    capacity: Math.max(0, session.capacity - (bookedBySession.get(session.id) ?? 0)),
  })).filter((session) => session.capacity > 0)
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0 })
  const instructor = typeof workshop.instructor === 'object' && workshop.instructor ? workshop.instructor : null

  return (
    <article className="pb-8">
      <ParentLink href={back} label="Workshops" current={workshop.title} />
      <PageTitle title={workshop.title} intro={workshop.summary} tone="purple" image={imageFrom(workshop.image)} imageAccent="purple" className="mt-3 sm:mt-4">
        <Badge tone={workshop.level === 'beginner' ? 'mint' : 'yellow'}>{levelLabel(workshop.level)}</Badge>
      </PageTitle>
      <div className="grid gap-block lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <aside className="framed grid content-start gap-4 p-6 offset-purple lg:col-start-2 lg:row-start-1">
          <h2 className="text-xl">Praktisch</h2>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
            <dt className="text-ink-soft">Niveau</dt><dd className="font-semibold">{levelLabel(workshop.level)}</dd>
            <dt className="text-ink-soft">Prijs</dt><dd className="font-semibold">{formatPrice(workshop.price)}</dd>
            <dt className="text-ink-soft">Groep</dt><dd className="font-semibold">Kleine groep (max. 8 deelnemers per sessie)</dd>
            {(workshop.location || facts.place) && <><dt className="text-ink-soft">Locatie</dt><dd className="font-semibold">{workshop.location || facts.place}</dd></>}
            {workshop.duration && <><dt className="text-ink-soft">Duur</dt><dd className="font-semibold">{workshop.duration}</dd></>}
          </dl>
          {instructor && <div className="grid gap-3 border-t border-line pt-4"><h3 className="font-semibold">Je begeleider</h3>{typeof instructor.photo === 'object' && instructor.photo?.url && <Image src={instructor.photo.url} alt={instructor.photo.alt || `Portret van ${instructor.name}`} width={160} height={160} className="size-24 rounded-full object-cover" unoptimized /> }<p className="font-semibold">{instructor.name}</p>{instructor.biography && <p className="text-sm text-ink-soft">{instructor.biography}</p>}</div>}
        </aside>
        <div className="grid content-start gap-block lg:col-start-1 lg:row-start-1">
          {Array.isArray(workshop.learningOutcomes) && workshop.learningOutcomes.length > 0 && <section aria-labelledby="outcomes" className="grid gap-3"><h2 id="outcomes" className="text-2xl">Na deze workshop kan je</h2><ul className="grid list-disc gap-2 pl-5">{workshop.learningOutcomes.map((item, index) => <li key={item.id ?? index}>{item.outcome}</li>)}</ul></section>}
          {workshop.recommendedFor && <section className="grid gap-2"><h2 className="text-2xl">Voor wie?</h2><p>{workshop.recommendedFor}</p></section>}
          {workshop.description && <section aria-labelledby="learn" className="grid gap-3"><h2 id="learn" className="text-2xl">Wat leer je?</h2><div className="rich-text"><RichText data={workshop.description} disableContainer /></div></section>}
          <TopicList topics={workshop.topics} />
          <section aria-labelledby="booking" className="grid gap-4 rounded-frame border border-line p-6">
            <div><h2 id="booking" className="font-heading text-2xl font-extrabold">Reserveer je plaats</h2><p className="mt-2 text-ink-soft">Kies een beschikbaar workshopmoment en vul je gegevens in. Je betaalt niet online.</p></div>
            <BookingForm workshop={workshop.slug} sessions={sessions} requestId={randomUUID()} />
          </section>
        </div>
      </div>
    </article>
  )
}
