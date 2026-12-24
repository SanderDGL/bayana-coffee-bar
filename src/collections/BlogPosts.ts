import { HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'
import { publicContent } from '../access'
import { checkUniqueSlug, preventDependentDeletion, requireExistingRelation } from '../lib/modelIntegrity'
import { slug } from './fields'

/** An educational article, coffee-world update or coffee review published by Bayana. */
export const BlogPosts: CollectionConfig = {
  slug: 'blogPosts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'publishedAt'],
  },
  access: publicContent,
  hooks: {
    beforeChange: [
      checkUniqueSlug,
      requireExistingRelation('image', 'media', 'This image no longer exists. Choose another image.'),
    ],
    beforeDelete: [
      preventDependentDeletion(
        'topics',
        'blogPosts',
        'This article is still linked to topics. Remove its topics before deleting it.',
      ),
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slug,
    { name: 'excerpt', type: 'textarea', required: true, maxLength: 300 },
    {
      name: 'content',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures.filter((feature) => feature.key !== 'heading'),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
        ],
      }),
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'author', type: 'text', required: true, defaultValue: 'Bayana Café Bar' },
    { name: 'publishedAt', type: 'date', required: true, defaultValue: () => new Date().toISOString() },
    {
      name: 'topics',
      type: 'relationship',
      relationTo: 'topics',
      hasMany: true,
      admin: { description: 'Select one or more topics to help visitors find this article.' },
    },
  ],
}
