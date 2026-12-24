import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { ButtonLink } from '@/components/site/ButtonLink'
import { PageTitle } from '@/components/site/PageTitle'
import { TopicList } from '@/components/site/TopicList'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }
async function findPost(slug: string) {
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'blogPosts', where: { slug: { equals: slug } }, depth: 2, limit: 1 })
  return result.docs[0]
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost((await params).slug)
  return post ? { title: post.title, description: post.excerpt } : {}
}
export default async function BlogArticlePage({ params }: Props) {
  const post = await findPost((await params).slug)
  if (!post) notFound()
  return <article className="grid gap-block pb-8">
    <PageTitle title={post.title} intro={post.excerpt} tone="purple" />
    <p className="text-sm text-ink-soft">{new Intl.DateTimeFormat('nl-BE', { dateStyle: 'long' }).format(new Date(post.publishedAt))} · {post.author}</p>
    <div className="rich-text max-w-reading">{post.content && <RichText data={post.content} disableContainer />}</div>
    <TopicList topics={post.topics} />
    <ButtonLink href="/blog" variant="secondary" className="w-fit">Back to the journal</ButtonLink>
  </article>
}
