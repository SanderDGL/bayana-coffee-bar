import { getPayload } from 'payload'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { Hero } from '@/components/site/Hero'
import { Badge } from '@/components/ui/badge'
import { SITE_NAME } from '@/content/bayana'
import { formatPrice, imageFrom } from '@/lib/format'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const payload = await getPayload({ config })
  const home = (await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1 })).docs[0]
  const workshops = (await payload.find({ collection: 'workshops', sort: 'createdAt', depth: 1, limit: 6 })).docs
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0 })
  const articles = (await payload.find({ collection: 'blogPosts', sort: '-publishedAt', limit: 3, depth: 0 })).docs

  return (
    <div className="grid gap-section pt-6 sm:pt-10">
      <Hero
        title={home?.title ?? SITE_NAME}
        text={home?.intro}
        actions={
          <>
            <ButtonLink href="/workshops" size="lg">Discover our workshops</ButtonLink>
            <ButtonLink href="/blog" variant="secondary" size="lg">Read the coffee journal</ButtonLink>
          </>
        }
      />

      <section aria-labelledby="story" className="grid gap-block rounded-panel bg-mint-wash p-6 sm:p-9">
        <p className="text-sm font-bold tracking-[0.08em] text-ink-soft uppercase">Coffee, craft & curiosity</p>
        <h2 id="story" className="text-2xl">More than a good cup</h2>
        <p className="max-w-reading text-lg">From carefully brewed filter coffee to hands-on workshops, Bayana is a place to explore the stories, flavours and techniques behind specialty coffee.</p>
        <ButtonLink href="/about" variant="link" className="w-fit">Get to know Bayana</ButtonLink>
      </section>

      <section aria-labelledby="workshops" className="grid gap-block">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="workshops" className="text-2xl">Explore our workshops</h2>
          <ButtonLink href="/workshops" variant="link">All workshops</ButtonLink>
        </div>
        <ul className="grid gap-block lg:grid-cols-2">
          {workshops.map((workshop) => (
            <li key={workshop.id} className="grid">
              <FramedCard title={workshop.title} href={`/workshops/${workshop.slug}`} image={imageFrom(workshop.image)} accent="purple">
                <Badge tone="mint">Small-group experience</Badge>
                <p>{workshop.summary}</p>
                <p className="font-semibold">{formatPrice(workshop.price)}</p>
              </FramedCard>
            </li>
          ))}
        </ul>
        {facts.pricingRule && <p className="max-w-reading text-sm text-ink-soft">{facts.pricingRule}</p>}
      </section>

      <section className="grid gap-block border-t border-line py-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-2xl">From the coffee journal</h2><ButtonLink href="/blog" variant="link">All articles</ButtonLink></div>
        <ul className="grid gap-block md:grid-cols-3">{articles.map((article) => <li key={article.id}><FramedCard title={article.title} href={`/blog/${article.slug}`} accent="purple" headingLevel="h3"><p>{article.excerpt}</p></FramedCard></li>)}</ul>
      </section>
    </div>
  )
}
