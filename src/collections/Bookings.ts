import type { CollectionConfig } from 'payload'
import { editorsOnly, editorsOrOwnBookings, nobody } from '../access'
import { requireExistingRelation } from '../lib/modelIntegrity'
import { checkPlaces } from '../tasks/book-slot/capacity'

export const SESSION_GONE_MESSAGE = 'This workshop session no longer exists. Choose another session.'

/** One participant's reservation for one dated Bayana workshop session. */
export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email', 'workshopSession', 'createdAt'] },
  access: { create: nobody, read: editorsOrOwnBookings, update: editorsOnly, delete: editorsOnly },
  hooks: {
    beforeChange: [
      requireExistingRelation('workshopSession', 'workshopSessions', SESSION_GONE_MESSAGE),
      checkPlaces,
    ],
  },
  fields: [
    { name: 'workshopSession', label: 'Workshop session', type: 'relationship', relationTo: 'workshopSessions', required: true },
    { name: 'firstName', label: 'First name', type: 'text', required: true, maxLength: 80 },
    { name: 'lastName', label: 'Last name', type: 'text', required: true, maxLength: 80 },
    { name: 'name', label: 'Full name (course check)', type: 'text', required: true, admin: { description: 'Stored as first name + last name for the course check.' } },
    { name: 'email', type: 'email', required: true },
    { name: 'note', type: 'textarea', maxLength: 500 },
    { name: 'requestId', type: 'text', unique: true, admin: { readOnly: true, position: 'sidebar', description: 'Prevents the same booking form from being saved twice.' } },
  ],
}
