import type { Metadata } from 'next'
import { getPayload, type Where } from 'payload'
import { PageTitle } from '@/components/site/PageTitle'
import { FramedCard } from '@/components/site/FramedCard'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = {
  title: 'Coffee journal',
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

  return (
    <div className="grid gap-block pb-8">
      <PageTitle title="The coffee journal" intro="Brewing guides, stories from the coffee world and tasting notes. Learn a little more with every cup." tone="purple" />
      <form action="/blog" method="get" className="grid gap-3 rounded-panel bg-mint-wash p-5 sm:grid-cols-[minmax(0,1fr)_minmax(12rem,16rem)_auto] sm:items-end">
        <label className="grid gap-1 text-sm font-semibold">Search articles
          <input name="q" defaultValue={q} maxLength={100} placeholder="Search coffee, brewing, origins…" className="min-h-11 rounded-control border border-line bg-white px-3 font-normal" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">Topic
          <select name="topic" defaultValue={topicSlug} className="min-h-11 rounded-control border border-line bg-white px-3 font-normal">
            <option value="">All topics</option>
            {topics.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
          </select>
        </label>
        <button className="min-h-11 rounded-control bg-ink px-5 font-semibold text-white" type="submit">Search</button>
      </form>
      <p className="text-sm text-ink-soft" role="status">{posts.length} {posts.length === 1 ? 'article' : 'articles'} found</p>
      {posts.length ? <ul className="grid gap-block md:grid-cols-2">{posts.map((post) => (
        <li key={post.id}><FramedCard title={post.title} href={`/blog/${post.slug}`} accent="purple" headingLevel="h2"><p>{post.excerpt}</p><p className="text-sm text-ink-soft">{new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long' }).format(new Date(post.publishedAt))} · {post.author}</p></FramedCard></li>
      ))}</ul> : <p>No articles match your search. Try another word or clear the topic filter.</p>}
    </div>
  )
}
