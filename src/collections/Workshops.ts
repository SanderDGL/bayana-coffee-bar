import type { CollectionConfig } from 'payload'
import { publicContent } from '../access'
import { checkUniqueSlug, requireExistingRelation } from '../lib/modelIntegrity'
import { slug } from './fields'

/** A Bayana coffee workshop. Dated bookable occurrences live in WorkshopSessions. */
export const Workshops: CollectionConfig = {
  slug: 'workshops',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'level', 'price', 'instructor'] },
  access: publicContent,
  hooks: {
    beforeChange: [
      checkUniqueSlug,
      requireExistingRelation('topics', 'topics', 'A selected topic no longer exists. Choose the topics again.'),
      requireExistingRelation('instructor', 'instructors', 'This instructor no longer exists. Choose another instructor.'),
      requireExistingRelation('image', 'media', 'This image no longer exists. Choose another image.'),
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    slug,
    { name: 'instructor', type: 'relationship', relationTo: 'instructors', required: true },
    { name: 'level', type: 'select', required: true, options: [{ label: 'Beginner', value: 'beginner' }, { label: 'Intermediate', value: 'intermediate' }] },
    { name: 'price', type: 'number', required: true, min: 0 },
    { name: 'summary', type: 'textarea', required: true, maxLength: 300 },
    { name: 'duration', type: 'text', required: true },
    { name: 'location', type: 'text', required: true },
    { name: 'recommendedFor', label: 'Recommended for', type: 'textarea', required: true },
    { name: 'learningOutcomes', label: 'Learning outcomes', type: 'array', fields: [{ name: 'outcome', type: 'text', required: true }] },
    { name: 'description', type: 'richText' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'topics', type: 'relationship', relationTo: 'topics', hasMany: true },
    { name: 'sessions', type: 'join', collection: 'workshopSessions', on: 'workshop' },
  ],
}
