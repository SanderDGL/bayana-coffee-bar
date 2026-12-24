import type { CollectionConfig } from 'payload'
import { publicContent } from '../access'
import { checkUniqueSlug, preventDependentDeletion, requireExistingRelation } from '../lib/modelIntegrity'
import { slug } from './fields'

/** A person who teaches one or more Bayana coffee workshops. */
export const Instructors: CollectionConfig = {
  slug: 'instructors',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'slug'] },
  access: publicContent,
  hooks: {
    beforeChange: [checkUniqueSlug, requireExistingRelation('photo', 'media', 'This photo no longer exists. Choose another image.')],
    beforeDelete: [
      preventDependentDeletion(
        'workshops',
        'instructor',
        'This instructor is still assigned to a workshop. Assign another instructor first, then delete this record.',
      ),
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    slug,
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'biography', type: 'textarea', required: true },
    { name: 'workshops', type: 'join', collection: 'workshops', on: 'instructor' },
  ],
}
