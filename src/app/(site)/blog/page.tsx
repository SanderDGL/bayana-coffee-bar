// The blog, /blog: our second user task, "find an article". The search word and the topic are in the
// address (/blog?q=v60&topic=tasting), so a filtered list can be shared, Back returns to it, and the
// page works without JavaScript.
import type { Metadata } from 'next'
import { getPayload, type Where } from 'payload'
import { PageTitle } from '@/components/site/PageTitle'
import { ButtonLink } from '@/components/site/ButtonLink'
import { FramedCard } from '@/components/site/FramedCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { formatDate } from '@/lib/format'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Blog',
  description: 'Brewing guides, stories from the coffee world and tasting notes from Bayana Café Bar.',
}

type Search = { q?: string | string[]; topic?: string | string[] }
export default async function BlogPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams
  const q = (Array.isArray(params.q) ? params.q[0] : params.q ?? '').trim().slice(0, 100)
  const topicSlug = (Array.isArray(params.topic) ? params.topic[0] : params.topic ?? '').trim()
  const payload = await getPayload({ config })
  const topics = (await payload.find({ collection: 'topics', sort: 'name', limit: 100, depth: 0 })).docs
  const topic = topics.find((item) => item.slug === topicSlug)
  const conditions: Where[] = []
  if (q) conditions.push({ or: [{ title: { like: q } }, { excerpt: { like: q } }, { author: { like: q } }] })
  if (topicSlug) conditions.push(topic ? { topics: { in: [topic.id] } } : { id: { exists: false } })
  const posts = (await payload.find({ collection: 'blogPosts', where: conditions.length ? { and: conditions } : {}, sort: '-publishedAt', depth: 1, limit: 100 })).docs

  const filtered = Boolean(q || topicSlug)

  return (
    <div className="grid gap-block pb-6">
      <PageTitle title="Blog" intro="Brewing guides, tasting tips and stories about where coffee comes from." tone="forest" className="mb-0" />
      <form action="/blog" method="get" aria-label="Find an article" className="grid gap-5 rounded-panel bg-soft-clay p-5 sm:p-6 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <div className="grid gap-2">
          <Label htmlFor="blog-search">Search</Label>
          <Input id="blog-search" name="q" type="search" defaultValue={q} maxLength={100} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="blog-topic">Topic</Label>
          <NativeSelect id="blog-topic" name="topic" defaultValue={topic?.slug ?? ''}>
            <NativeSelectOption value="">All topics</NativeSelectOption>
            {topics.map((item) => (
              <NativeSelectOption key={item.id} value={item.slug}>{item.name}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">Show articles</Button>
          {filtered && <ButtonLink href="/blog" variant="secondary">Clear filters</ButtonLink>}
        </div>
      </form>

      {/* role="status": a screen reader reads out how many articles the filters left. */}
      <div role="status"><h2 className="text-2xl">
        {posts.length} {posts.length === 1 ? 'article' : 'articles'}
        {topic && ` about ${topic.name}`}
        {q && ` with "${q}"`}
      </h2></div>
      {posts.length > 0 ? (
        <ul className="grid gap-block md:grid-cols-2">
          {posts.map((post) => (
            <li key={post.id} className="grid">
              <FramedCard title={post.title} href={`/blog/${post.slug}`} accent="forest">
                <p>{post.excerpt}</p>
                <p className="text-ink-soft">{formatDate(post.publishedAt)}, by {post.author}</p>
              </FramedCard>
            </li>
          ))}
        </ul>
      ) : (
        <p>{filtered ? 'No article matches. Try another word or topic.' : 'Our first articles come soon.'}</p>
      )}
    </div>
  )
}
