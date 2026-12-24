import type { CollectionConfig } from 'payload'
import { publicContent } from '../access'
import { preventCapacityReduction, preventDependentDeletion, requireExistingRelation } from '../lib/modelIntegrity'
import { positiveInteger } from './fields'

/** A dated, bookable occurrence of a workshop. A booking will belong to one session. */
export const WorkshopSessions: CollectionConfig = {
  slug: 'workshopSessions',
  admin: {
    useAsTitle: 'startsAt',
    defaultColumns: ['workshop', 'startsAt', 'endsAt', 'capacity'],
  },
  access: publicContent,
  hooks: {
    beforeChange: [
      requireExistingRelation('workshop', 'workshops', 'This workshop no longer exists. Choose another workshop.'),
      preventCapacityReduction,
    ],
    beforeDelete: [
      preventDependentDeletion(
        'bookings',
        'workshopSession',
        'This session still has bookings. Move or delete those bookings before deleting the session.',
      ),
    ],
  },
  fields: [
    {
      name: 'workshop',
      type: 'relationship',
      relationTo: 'workshops',
      required: true,
    },
    {
      name: 'startsAt',
      label: 'Start date and time',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH:mm', timeFormat: 'HH:mm' } },
    },
    {
      name: 'endsAt',
      label: 'End date and time',
      type: 'date',
      required: true,
      admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH:mm', timeFormat: 'HH:mm' } },
      validate: (value, { siblingData }) => {
        const sibling = siblingData as { startsAt?: string | null } | undefined
        if (!value || !sibling?.startsAt) return true
        return new Date(String(value)) > new Date(String(sibling.startsAt)) || 'The end must be after the start.'
      },
    },
    {
      name: 'capacity',
      label: 'Maximum number of participants',
      type: 'number',
      required: true,
      defaultValue: 8,
      min: 1,
      validate: positiveInteger,
    },
    {
      name: 'location',
      type: 'text',
      admin: { description: 'Leave empty to use the workshop location.' },
    },
    {
      name: 'bookings',
      type: 'join',
      collection: 'bookings',
      on: 'workshopSession',
      access: { read: ({ req }) => Boolean(req.user) },
    },
  ],
}
