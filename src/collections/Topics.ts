import type { CollectionConfig } from 'payload'
import { publicContent } from '../access'
import { checkUniqueSlug, preventDependentDeletion } from '../lib/modelIntegrity'
import { slug } from './fields'

// A subject a workshop can cover, such as tyres or gears. Users filter the workshops by topic.
export const Topics: CollectionConfig = {
  slug: 'topics',
  admin: {
    useAsTitle: 'name',
  },
  access: publicContent,
  hooks: {
    beforeChange: [checkUniqueSlug],
    beforeDelete: [
      preventDependentDeletion(
        'workshops',
        'topics',
        'This topic is still used by workshops. Remove it from each workshop before deleting the topic.',
      ),
      preventDependentDeletion(
        'blogPosts',
        'topics',
        'This topic is still used by blog articles. Remove it from each article before deleting the topic.',
      ),
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    slug,
    {
      name: 'description',
      type: 'textarea',
    },
    // Reverse side of the blog's many-to-many relationship. The links are stored on BlogPosts.
    {
      name: 'blogPosts',
      type: 'join',
      collection: 'blogPosts',
      on: 'topics',
    },
    // Kept temporarily while the workshop finder is migrated away from the starter's topic filter.
    { name: 'workshops', type: 'join', collection: 'workshops', on: 'topics' },
  ],
}
