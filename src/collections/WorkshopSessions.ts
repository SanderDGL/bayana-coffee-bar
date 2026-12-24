import type { CollectionConfig } from 'payload'
import { editorsOnlyField, isEditor, publicContent } from '../access'
import { formatSlotTime } from '../lib/format'
import { preventCapacityReduction, preventDependentDeletion, requireExistingRelation } from '../lib/modelIntegrity'
import { positiveInteger } from './fields'

/** A dated session of a workshop that users can book. Each booking belongs to one session. */
export const WorkshopSessions: CollectionConfig = {
  slug: 'workshopSessions',
  admin: {
    useAsTitle: 'startsAt',
    defaultColumns: ['label', 'workshop', 'capacity'],
  },
  access: publicContent,
  hooks: {
    beforeChange: [
      requireExistingRelation('workshop', 'workshops', 'This workshop no longer exists. Choose another workshop.'),
      preventCapacityReduction,
    ],
    afterRead: [
      ({ doc, req }) => {
        // Code on the server reads with full rights, so the editors-only rule on 'bookings' is not enough
        // by itself: anyone who is not a logged-in editor never receives the names and e-mail addresses.
        if (!isEditor({ req })) delete doc.bookings
        return doc
      },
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
    // Not stored: worked out from startsAt each time, so the list in /admin shows Brussels time.
    {
      name: 'label',
      label: 'When (Brussels time)',
      type: 'text',
      virtual: true,
      admin: { hidden: true },
      hooks: { afterRead: [({ siblingData }) => (siblingData.startsAt ? formatSlotTime(siblingData.startsAt) : 'Session')] },
    },
    {
      name: 'bookings',
      type: 'join',
      collection: 'bookings',
      on: 'workshopSession',
      access: { read: editorsOnlyField },
    },
  ],
}
