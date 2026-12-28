// The home page. It says what Bayana offers and leads to our two user tasks: book a workshop, and find
// an article on the blog. The title and intro, the workshops and the articles all come from the records
// editors keep in /admin, so a change there shows here at once.
import { getPayload } from 'payload'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { Hero } from '@/components/site/Hero'
import { WorkshopCard } from '@/components/site/WorkshopCard'
import { SITE_NAME } from '@/content/campus-cycle'
import { formatDate } from '@/lib/format'
import config from '@/payload.config'

// Read the database on every visit, never once while the site is built: editors' changes then show
// at once, and the build needs no database.
export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config })
  const home = (await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1 })).docs[0]
  const workshops = (
    await payload.find({ collection: 'workshops', sort: 'createdAt', depth: 1, limit: 3, joins: false, populate: { topics: { name: true, slug: true } } })
  ).docs
  // The three newest articles.
  const articles = (await payload.find({ collection: 'blogPosts', sort: '-publishedAt', depth: 0, limit: 3 })).docs
  // The facts several pages share, such as what the price includes (src/globals/SiteFacts.ts).
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0 })
  // The home page's photo, from its record in /admin (Pages → home → Image).
  const photo = home?.image && typeof home.image === 'object' && home.image.url ? home.image : null
  const heroImage = photo
    ? { src: photo.url!, alt: photo.alt ?? '', width: photo.width ?? 1200, height: photo.height ?? 900 }
    : null

  return (
    <div className="grid gap-section pt-6 sm:pt-10">
      <Hero
        title={home?.title ?? SITE_NAME}
        text={home?.intro}
        image={heroImage}
        actions={
          <>
            <ButtonLink href="/workshops" size="lg">Book a workshop</ButtonLink>
            <ButtonLink href="/blog" variant="secondary" size="lg">Read the blog</ButtonLink>
          </>
        }
      />

      <section aria-labelledby="workshops" className="grid gap-block">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="workshops" className="text-2xl">Our workshops</h2>
          <ButtonLink href="/workshops" variant="link">See all workshops</ButtonLink>
        </div>
        {workshops.length === 0 ? (
          <p>Our first workshops open soon.</p>
        ) : (
          <ul className="grid gap-block lg:grid-cols-3">
            {workshops.map((workshop) => (
              <li key={workshop.id} className="grid">
                                <WorkshopCard workshop={workshop} compact />
              </li>
            ))}
          </ul>
        )}
        {facts.pricingRule && <p className="max-w-(--container-reading) text-ink-soft">{facts.pricingRule}</p>}
      </section>

      <section aria-labelledby="articles" className="grid gap-block">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="articles" className="text-2xl">New on the blog</h2>
          <ButtonLink href="/blog" variant="link">See all articles</ButtonLink>
        </div>
        {articles.length === 0 ? (
          <p>Our first articles come soon.</p>
        ) : (
          <ul className="grid gap-block md:grid-cols-3">
            {articles.map((article) => (
              <li key={article.id} className="grid">
                <FramedCard title={article.title} href={`/blog/${article.slug}`} accent="forest">
                  <p>{article.excerpt}</p>
                  <p className="text-ink-soft">{formatDate(article.publishedAt)}</p>
                </FramedCard>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
