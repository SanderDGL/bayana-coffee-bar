// One topic's page, /topics/<slug>: the articles about it, and the workshops that cover it. This is the
// other side of our many-to-many: each article links its topics, and each topic lists its articles.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { PageTitle } from '@/components/site/PageTitle'
import { ParentLink } from '@/components/site/ParentLink'
import { formatDate, formatPrice } from '@/lib/format'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }> }

// cache(): the page and its browser-tab title ask for the same records once per visit.
const findTopic = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'topics',
    where: { slug: { equals: slug } },
    // depth 1 brings the linked articles and workshops with it, through the two join fields.
    depth: 1,
    joins: { blogPosts: { sort: '-publishedAt', limit: 100 }, workshops: { sort: 'createdAt', limit: 100 } },
    limit: 1,
  })
  return found.docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const topic = await findTopic((await params).slug)
  return topic ? { title: topic.name, description: topic.description ?? undefined } : {}
}

export default async function TopicPage({ params }: Props) {
  const topic = await findTopic((await params).slug)
  if (!topic) notFound()
  const articles = (topic.blogPosts?.docs ?? []).filter((article) => typeof article === 'object')
  const workshops = (topic.workshops?.docs ?? []).filter((workshop) => typeof workshop === 'object')

  return (
    <div className="pb-6">
      <ParentLink href="/blog" label="Blog" current={topic.name} />
      <PageTitle title={topic.name} intro={topic.description} tone="forest" className="mt-3 sm:mt-4" />
      <div className="grid gap-section">
        <section aria-labelledby="articles" className="grid gap-block">
          <h2 id="articles" className="text-2xl">{articles.length === 0 ? 'No articles about this yet' : `Articles about ${topic.name}`}</h2>
          {articles.length > 0 && (
            <ul className="grid gap-block md:grid-cols-2">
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
          <ButtonLink href="/blog" variant="link" className="w-fit">See all articles</ButtonLink>
        </section>
        {workshops.length > 0 && (
          <section aria-labelledby="workshops" className="grid gap-block">
            <h2 id="workshops" className="text-2xl">{`Workshops about ${topic.name}`}</h2>
            <ul className="grid gap-block md:grid-cols-2">
              {workshops.map((workshop) => (
                <li key={workshop.id} className="grid">
                  <FramedCard title={workshop.title} href={`/workshops/${workshop.slug}`} accent="sage">
                    <p>{workshop.summary}</p>
                    <p className="font-semibold">{formatPrice(workshop.price)}</p>
                  </FramedCard>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
