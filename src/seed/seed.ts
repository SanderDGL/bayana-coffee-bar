// The seed: puts our first Bayana Café Bar content into a new site's database, so the site has real
// pages, workshops and articles to show from its very first day.
//
// It adds the example content ONCE PER DATABASE. After a run that finished without an error, it notes
// that in the database (one row in a small table of its own: src/seed/exampleFlag.ts). Every later run
// reads that note first and adds nothing (src/seed/run.ts):
// - each production build (scripts/build.mjs) then prints "SEED: skipped (the example content was
//   added before; your editors' changes are kept)";
// - `npm run seed` on your own computer does the same.
// So whatever editors change or delete in /admin stays that way: nothing comes back after a deploy.
// A preview database is a copy of production, note included, so it is never seeded again either.
//
// `npm run seed -- --again` adds back only the example records that are missing (it looks for each
// one: most records by slug, sessions by workshop). It never overwrites
// a record that exists, because an editor may have changed it, and the note stays.
//
// The first editor account (from FIRST_ADMIN_EMAIL and FIRST_ADMIN_PASSWORD) is a separate step that
// runs first, on every run: it is created only when no editor exists yet (src/seed/run.ts).
//
// It creates no bookings: those only come from the booking form on the website.
//
// To replace the example with your own content:
// - before your first deploy: change the facts in src/content/campus-cycle.ts, the workshops and
//   topics in src/content/bayana.ts, and the page texts and articles below; after it, edit the records in /admin instead (the seed does not run again);
// - to start from an empty site, set ADD_EXAMPLE_CONTENT to false before your first deploy: the first
//   editor is still created. After it, delete the example records in /admin (they do not come back).
import type { CollectionSlug, Payload, Where } from 'payload'
import { BAYANA } from '../content/bayana'
import { CAMPUS_CYCLE, MADE_UP_DATA_NOTICE, SITE_NAME } from '../content/campus-cycle'
import { SITE_TIME_ZONE } from '../lib/format'
import { richText } from './richText'

// true: a new site starts with this first content. Set it to false before your first deploy to
// start from an empty site (only the first editor is created) and add your own content in /admin. After
// your first deploy, changing it changes nothing: delete the example records in /admin instead (they
// do not come back).
export const ADD_EXAMPLE_CONTENT = true

export const PAGES = [
  {
    title: 'Bayana Café Bar',
    slug: 'home',
    intro:
      'Learn to make better coffee in a hands-on workshop in the centre of Ghent.',
    // No body: the workshops and articles on the home page come from their own records.
  },
  {
    title: 'About Bayana Café Bar',
    slug: 'about',
    intro: 'Who we are, what we do and where to find us.',
    body: richText([
      {
        paragraph:
          'Bayana Café Bar is a fictional specialty coffee café in the centre of Ghent. Luuk Peeters, a barista and roaster, started it in 2018.',
      },
      { heading: 'Our workshops' },
      // No dates here: each workshop's page shows them from its own records.
      {
        paragraph: 'We want to share what we know about coffee, not only serve it. In the space next to the café we give workshops about brewing and tasting.',
      },
      { heading: 'Where to find us' },
      // A link, not the address: the Contact page shows the place from the Site facts global.
      { paragraph: ['See the ', { text: 'Contact page', url: '/contact' }, '.'] },
    ]),
  },
  {
    title: 'Contact',
    slug: 'contact',
    intro: 'Questions about a workshop? Send us an e-mail.',
    // Prose only: the Contact page shows the e-mail address and the place from the Site facts global.
    body: richText([
      { paragraph: 'There is no contact form on this site: send an e-mail instead.' },
      {
        paragraph:
          'This site is a practice project, so the e-mail address above is not a real one: it ends in .example, a name set aside for examples, and nothing sent to it arrives anywhere.',
      },
    ]),
  },
  // When you add a field to the booking form or switch on analytics, change this page in /admin too:
  // the seed never changes a page that exists.
  {
    title: 'Privacy',
    slug: 'privacy',
    intro: 'What this site keeps about you, why, who can see it and for how long.',
    body: richText([
      { heading: 'What the booking form saves' },
      {
        paragraph:
          'When you book a workshop, the site saves your first and last name, your e-mail address, the session you chose and your note, if you wrote one. It saves them to hold your place.',
      },
      { heading: 'Who can see it' },
      {
        paragraph:
          "Only the site's editors, who log in to /admin.",
      },
      { heading: 'How long it is kept' },
      { paragraph: 'Until an editor deletes it.' },
      { heading: 'Stopping spam' },
      {
        paragraph:
          'When you send a form, the site keeps a scrambled code made from your internet (IP) address, for one hour, to stop anyone who sends forms too often. The address itself is not stored.',
      },
      { heading: 'Cookies' },
      {
        paragraph:
          'This site sets cookies only for people who log in, such as an editor in /admin: one to keep them logged in, and one that remembers the look they chose for /admin.',
      },
      { heading: 'A practice project' },
      { paragraph: MADE_UP_DATA_NOTICE },
    ]),
  },
]

// The first articles. Each one names its topics by slug: a topic can have many articles and an article
// many topics (our many-to-many).
const ARTICLES = [
  {
    title: 'Getting started with coffee cupping',
    slug: 'getting-started-cupping',
    excerpt: 'Learn to compare coffees and describe aroma, acidity, sweetness and body.',
    publishedAt: '2026-12-15T09:00:00.000Z',
    topics: ['tasting', 'coffee-origins'],
    paragraphs: [
      'Cupping is a simple way to compare coffees side by side. It helps you slow down, notice details and talk about what you taste.',
      'Notice the aroma before and after adding water. As the coffee cools, its fragrance and flavour can change.',
      'Describe rather than judge: notice aroma, acidity, sweetness, body and aftertaste. There are no wrong first impressions.',
    ],
  },
  {
    title: 'V60: small details, a different cup',
    slug: 'v60-small-details',
    excerpt: 'A practical introduction to pour-over brewing and repeatable recipes.',
    publishedAt: '2026-12-08T09:00:00.000Z',
    topics: ['pour-over-coffee', 'manual-brewing'],
    paragraphs: [
      'Pour-over brewing gives you control over how water meets the coffee. A few simple habits help make your cup more consistent.',
      'Rinse the paper filter with hot water, warm the brewer and server, and weigh your coffee and water so you can repeat a recipe.',
      'Taste and adjust one variable at a time. Grind size, water temperature and pouring rhythm can all change the result.',
    ],
  },
  {
    title: 'A beginner’s guide to specialty coffee',
    slug: 'beginners-guide-specialty-coffee',
    excerpt: 'Discover quality, origin, processing and the people behind every cup.',
    publishedAt: '2026-12-01T09:00:00.000Z',
    topics: ['coffee-origins'],
    paragraphs: [
      'Specialty coffee is about more than a score or a label. It is a way of paying attention to quality, origin and the work behind every cup.',
      'Every coffee begins with a plant and a place. Variety, climate, altitude, soil and processing all influence the character of the beans.',
      'You do not need expert vocabulary to enjoy coffee. Start by noticing what you smell and taste: perhaps fruit, flowers, chocolate, nuts or spice.',
    ],
  },
]

// How many weeks ahead each workshop's first two sessions are, always on a Saturday. Counted from the
// day the seed runs, so a new site always has sessions that users can still book.
const SESSION_WEEKS: Record<string, number[]> = {
  'manual-brewing': [3, 6],
  'world-of-drip-coffee': [4, 7],
  'coffee-cupping': [5, 8],
}
const SESSION_PLACES = 8

/** The Saturday `weeks` weeks after this week's one, at `hour` o'clock in Brussels. */
export function saturdayAt(now: Date, weeks: number, hour: number): Date {
  const days = ((6 - now.getUTCDay() + 7) % 7) + weeks * 7
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + days, hour))
  // The database stores UTC. Brussels is one hour ahead in winter and two in summer: read which hour
  // it is there at this moment, and go back by the difference.
  const there = Number(new Intl.DateTimeFormat('en-GB', { timeZone: SITE_TIME_ZONE, hour: '2-digit', hourCycle: 'h23' }).format(date))
  return new Date(date.getTime() - (there - hour) * 60 * 60 * 1000)
}

export type SeedResult = { created: number; skipped: number }

/**
 * Adds the first content that is missing, and leaves everything that exists alone.
 * Returns how many records it created and how many it found already there.
 */
export async function seed(payload: Payload): Promise<SeedResult> {
  const result: SeedResult = { created: 0, skipped: 0 }

  // overrideAccess: true - the seed is the site's own code, run by the build or by you, not a request
  // from a user. The access rules (only editors may create content) are for requests; here there is no
  // logged-in editor to check, so the seed is allowed to create content directly.
  async function findOne(collection: CollectionSlug, where: Where) {
    const found = await payload.find({
      collection,
      where,
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    return found.docs[0] as { id: number | string } | undefined
  }

  // Creates a record only when `existing` is missing. Returns its id either way, so a later record
  // could link to it.
  async function keepOrCreate(
    existing: { id: number | string } | undefined,
    create: () => Promise<{ id: number }>,
  ) {
    if (existing) {
      result.skipped += 1
      return Number(existing.id)
    }
    const record = await create()
    result.created += 1
    return record.id
  }

  // 1. The topics, before the articles and workshops that link to them: slug -> id.
  const topicIds = new Map<string, number>()
  for (const topic of BAYANA.topics) {
    const id = await keepOrCreate(await findOne('topics', { slug: { equals: topic.slug } }), () =>
      payload.create({ collection: 'topics', data: { ...topic }, overrideAccess: true }),
    )
    topicIds.set(topic.slug, id)
  }
  const idsOf = (slugs: readonly string[]) => slugs.map((slug) => topicIds.get(slug)).filter((id) => id !== undefined)

  // 2. The instructor, the workshops, and each workshop's first sessions.
  const { instructor } = BAYANA
  const instructorId = await keepOrCreate(await findOne('instructors', { slug: { equals: instructor.slug } }), () =>
    payload.create({ collection: 'instructors', data: { ...instructor }, overrideAccess: true }),
  )
  for (const { paragraphs, topics, learningOutcomes, ...workshop } of BAYANA.workshops) {
    const workshopId = await keepOrCreate(await findOne('workshops', { slug: { equals: workshop.slug } }), () =>
      payload.create({
        collection: 'workshops',
        data: {
          ...workshop,
          instructor: instructorId,
          topics: idsOf(topics),
          learningOutcomes: learningOutcomes.map((outcome) => ({ outcome })),
          description: richText(paragraphs.map((paragraph) => ({ paragraph }))),
        },
        overrideAccess: true,
      }),
    )
    // A workshop that has a session already keeps its own: editors plan them from then on.
    if (await findOne('workshopSessions', { workshop: { equals: workshopId } })) {
      result.skipped += 1
      continue
    }
    for (const weeks of SESSION_WEEKS[workshop.slug] ?? []) {
      const now = new Date()
      await payload.create({
        collection: 'workshopSessions',
        data: {
          workshop: workshopId,
          startsAt: saturdayAt(now, weeks, 10).toISOString(),
          endsAt: saturdayAt(now, weeks, 12).toISOString(),
          capacity: SESSION_PLACES,
        },
        overrideAccess: true,
      })
      result.created += 1
    }
  }

  // 3. The pages.
  for (const page of PAGES) {
    await keepOrCreate(await findOne('pages', { slug: { equals: page.slug } }), () =>
      payload.create({ collection: 'pages', data: page, overrideAccess: true }),
    )
  }

  // 4. The articles.
  for (const { paragraphs, topics, ...article } of ARTICLES) {
    await keepOrCreate(await findOne('blogPosts', { slug: { equals: article.slug } }), () =>
      payload.create({
        collection: 'blogPosts',
        data: {
          ...article,
          author: SITE_NAME,
          topics: idsOf(topics),
          content: richText(paragraphs.map((paragraph) => ({ paragraph }))),
        },
        overrideAccess: true,
      }),
    )
  }

  // 5. The Site facts: the facts several pages show, kept in one place. A global always "exists" (it
  // reads as empty until it is first saved), so an empty pricing rule means it was never filled in.
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0, overrideAccess: true })
  if (facts.pricingRule) {
    result.skipped += 1
  } else {
    await payload.updateGlobal({
      slug: 'site-facts',
      data: { pricingRule: CAMPUS_CYCLE.pricingRule, place: CAMPUS_CYCLE.place, email: CAMPUS_CYCLE.email },
      overrideAccess: true,
    })
    result.created += 1
  }

  return result
}
