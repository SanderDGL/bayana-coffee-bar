// One article, /blog/<slug>, with its topics.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { ButtonLink } from '@/components/site/ButtonLink'
import { PageTitle } from '@/components/site/PageTitle'
import { ParentLink } from '@/components/site/ParentLink'
import { TopicList } from '@/components/site/TopicList'
import { formatDate, imageFrom } from '@/lib/format'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }

// cache(): the page and its browser-tab title ask for the same record once per visit.
const findPost = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'blogPosts', where: { slug: { equals: slug } }, depth: 1, limit: 1 })
  return result.docs[0]
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost((await params).slug)
  return post ? { title: post.title, description: post.excerpt } : {}
}
export default async function BlogArticlePage({ params }: Props) {
  const post = await findPost((await params).slug)
  if (!post) notFound()
  return (
    <article className="pb-6">
      <ParentLink href="/blog" label="Blog" current={post.title} />
      <PageTitle title={post.title} intro={post.excerpt} image={imageFrom(post.image)} imageAccent="purple" tone="purple" className="mt-3 sm:mt-4" />
      <div className="grid gap-block">
        <p className="text-ink-soft">{formatDate(post.publishedAt)} · {post.author}</p>
        <div className="rich-text">
          <RichText data={post.content} disableContainer />
        </div>
        {/* Our many-to-many, from the article's side: each topic leads to all articles about it. */}
        <TopicList topics={post.topics} />
        <ButtonLink href="/blog" variant="secondary" className="w-fit">Back to the blog</ButtonLink>
      </div>
    </article>
  )
}
