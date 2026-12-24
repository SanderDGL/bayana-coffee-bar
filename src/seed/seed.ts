import type { Payload } from 'payload'
import { BAYANA } from '../content/bayana'
import { richText } from './richText'

export const ADD_EXAMPLE_CONTENT = true
export type SeedResult = { created: number; skipped: number }

const PAGES = [
  { title: 'Bayana Café Bar', slug: 'home', intro: 'A specialty coffee café in Ghent. Discover the craft behind a great cup, join a hands-on workshop and explore the world of coffee.' },
  { title: 'Our story', slug: 'about', intro: 'Good coffee, curiosity and a place to learn together.', body: richText([{ paragraph: `Bayana Café Bar is a specialty coffee café in Ghent, founded in 2018 by ${BAYANA.founder}. We bring Scandinavian simplicity together with playful details and a warm welcome.` }, { heading: 'Coffee with curiosity' }, { paragraph: 'We believe coffee is best enjoyed when people can explore it. Our workshops make specialty coffee approachable: ask questions, experiment, taste and learn at your own pace.' }, { heading: 'Our purpose' }, { paragraph: 'Bayana exists to make specialty coffee welcoming and understandable. We want every guest to leave with more curiosity and confidence than when they arrived.' }, { heading: 'Credits' }, { paragraph: 'Bayana Café Bar, its founder profile and all workshop content are fictional elements created for an academic project.' }]) },
  { title: 'Contact', slug: 'contact', intro: 'Questions about a workshop or the café? We would love to hear from you.', body: richText([{ paragraph: `Visit us in ${BAYANA.place} or contact us at ${BAYANA.email}.` }]) },
  { title: 'Privacy', slug: 'privacy', intro: 'How workshop booking information is used.', body: richText([{ heading: 'Booking information' }, { paragraph: 'When you book a workshop, the site stores the name, e-mail address and workshop session you provide. This information is used only to manage the booking.' }, { heading: 'Study project' }, { paragraph: 'This is a fictional study project. Use made-up contact details when testing the booking form.' }]) },
]

const ARTICLES = [
  { title: 'A beginner’s guide to specialty coffee', slug: 'beginners-guide-specialty-coffee', excerpt: 'Discover quality, origin, processing and the people behind every cup.', author: 'Bayana Café Bar', topics: ['coffee-origins'], paragraphs: ['Specialty coffee is about more than a score or a label. It is a way of paying attention to quality, origin and the work behind every cup.', 'Every coffee begins with a plant and a place. Variety, climate, altitude, soil and processing all influence the character of the beans.', 'You do not need expert vocabulary to enjoy coffee. Start by noticing what you smell and taste: perhaps fruit, flowers, chocolate, nuts or spice.'] },
  { title: 'V60: small details, a different cup', slug: 'v60-small-details', excerpt: 'A practical introduction to pour-over brewing and repeatable recipes.', author: 'Bayana Café Bar', topics: ['pour-over-coffee'], paragraphs: ['Pour-over brewing gives you control over how water meets the coffee. A few simple habits help make your cup more consistent.', 'Rinse the paper filter with hot water, warm the brewer and server, and weigh your coffee and water so you can repeat a recipe.', 'Taste and adjust one variable at a time. Grind size, water temperature and pouring rhythm can all change the result.'] },
  { title: 'Getting started with coffee cupping', slug: 'getting-started-cupping', excerpt: 'Learn to compare coffees and describe aroma, acidity, sweetness and body.', author: 'Bayana Café Bar', topics: ['tasting', 'coffee-origins'], paragraphs: ['Cupping is a simple way to compare coffees side by side. It helps you slow down, notice details and talk about what you taste.', 'Notice the aroma before and after adding water. As the coffee cools, its fragrance and flavour can change.', 'Describe rather than judge: notice aroma, acidity, sweetness, body and aftertaste. There are no wrong first impressions.'] },
]

/** Idempotent starter content: existing editor-managed records are never overwritten. */
export async function seed(payload: Payload): Promise<SeedResult> {
  const result: SeedResult = { created: 0, skipped: 0 }
  const keep = async (collection: 'topics' | 'instructors' | 'workshops' | 'workshopSessions' | 'blogPosts' | 'pages', slug: string, data: Record<string, unknown>) => {
    const found = await payload.find({ collection: collection as never, where: { slug: { equals: slug } }, limit: 1, depth: 0, overrideAccess: true })
    const existing = (found as unknown as { docs: Array<{ id: string | number }> }).docs[0]
    if (existing) { result.skipped += 1; return existing.id }
    const created = await payload.create({ collection: collection as never, data: data as never, overrideAccess: true })
    result.created += 1
    return (created as unknown as { id: string | number }).id
  }

  const topicIds = new Map<string, number>()
  for (const topic of BAYANA.topics) topicIds.set(topic.slug, Number(await keep('topics', topic.slug, { ...topic })))

  const instructorId = Number(await keep('instructors', 'luuk-peeters', {
    name: BAYANA.founder, slug: 'luuk-peeters', biography: 'Founder of Bayana Café Bar. Luuk shares his passion for specialty coffee, careful brewing and the stories behind every origin.',
  }))

  const workshopIds = new Map<string, number>()
  for (const workshop of BAYANA.workshops) {
    const description = richText(workshop.paragraphs.map((paragraph) => ({ paragraph })))
    workshopIds.set(workshop.slug, Number(await keep('workshops', workshop.slug, {
      title: workshop.title, slug: workshop.slug, instructor: instructorId, level: workshop.level,
      price: workshop.price, summary: workshop.summary, duration: workshop.duration, location: workshop.location,
      recommendedFor: workshop.recommendedFor,
      learningOutcomes: workshop.learningOutcomes.map((outcome) => ({ outcome })),
      description, topics: workshop.topics.map((topic) => topicIds.get(topic)).filter(Boolean),
    })))
  }

  // Example sessions are deliberately dated in 2027 so a fresh install has bookable demo dates.
  const sessionSeeds = [
    ['manual-brewing', '2027-01-16T09:00:00.000Z', '2027-01-16T11:00:00.000Z'],
    ['world-of-drip-coffee', '2027-01-23T13:00:00.000Z', '2027-01-23T15:00:00.000Z'],
    ['coffee-cupping', '2027-01-30T09:00:00.000Z', '2027-01-30T11:00:00.000Z'],
  ] as const
  for (const [slug, startsAt, endsAt] of sessionSeeds) {
    const workshop = workshopIds.get(slug)
    if (!workshop) continue
    const found = await payload.find({ collection: 'workshopSessions', where: { and: [{ workshop: { equals: workshop } }, { startsAt: { equals: startsAt } }] }, limit: 1, depth: 0, overrideAccess: true })
    if (found.docs[0]) result.skipped += 1
    else { await payload.create({ collection: 'workshopSessions', data: { workshop, startsAt, endsAt, capacity: 8, location: 'Bayana Café Bar, Ghent' }, overrideAccess: true }); result.created += 1 }
  }

  for (const article of ARTICLES) {
    const { paragraphs, topics, ...fields } = article
    await keep('blogPosts', article.slug, {
      ...fields, content: richText(paragraphs.map((paragraph) => ({ paragraph }))),
      publishedAt: new Date('2026-12-01T10:00:00.000Z').toISOString(),
      topics: topics.map((topic) => topicIds.get(topic)).filter(Boolean),
    })
  }

  for (const page of PAGES) await keep('pages', page.slug, page)
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0, overrideAccess: true })
  if (!facts.pricingRule) {
    await payload.updateGlobal({ slug: 'site-facts', data: { pricingRule: BAYANA.pricingRule, place: BAYANA.place, email: BAYANA.email }, overrideAccess: true })
    result.created += 1
  } else result.skipped += 1

  return result
}
