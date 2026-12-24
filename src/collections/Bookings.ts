import type { CollectionConfig } from 'payload'
import { editorsOnly, nobody } from '../access'
import { requireExistingRelation } from '../lib/modelIntegrity'
import { checkPlaces } from '../tasks/book-slot/capacity'

// What the check below says when a booking's workshop session is deleted while someone is booking it. The
// booking form (src/tasks/book-slot/createBooking.ts) recognises it by this text, so keep it in this
// one place.
export const SESSION_GONE_MESSAGE = 'This session no longer exists. Choose another session.'

// One user's booking for one workshop session. It holds a name and an e-mail address, so it is private:
// only editors can see it.
export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    useAsTitle: 'name',
  },
  // Nobody can create a booking in /admin or through the API, not even an editor. The booking form on
  // the website checks the details and the free places first, then saves the booking itself.
  access: {
    create: nobody,
    read: editorsOnly,
    update: editorsOnly,
    delete: editorsOnly,
  },
  hooks: {
    beforeChange: [
      requireExistingRelation('workshopSession', 'workshopSessions', SESSION_GONE_MESSAGE),
      // The full name follows the two name fields, also when an editor corrects one of them.
      ({ data, originalDoc }) => {
        const { firstName, lastName } = { ...originalDoc, ...data }
        return { ...data, name: `${firstName} ${lastName}`.trim() }
      },
      // The places rule: no booking in a full session, also when an editor moves a booking.
      checkPlaces,
    ],
  },
  fields: [
    // Every booking belongs to exactly one dated session of a workshop.
    {
      name: 'workshopSession',
      type: 'relationship',
      relationTo: 'workshopSessions',
      required: true,
      admin: { description: 'The workshop session this booking is for.' },
    },
    { name: 'firstName', type: 'text', required: true, maxLength: 80 },
    { name: 'lastName', type: 'text', required: true, maxLength: 80 },
    // The course's check looks for our team code in this one field (src/course-check.config.ts).
    {
      name: 'name',
      label: 'Full name',
      type: 'text',
      required: true,
      admin: { readOnly: true, description: 'Filled in from the first and last name.' },
    },
    {
      name: 'email',
      type: 'email',
      required: true,
    },
    {
      name: 'note',
      type: 'textarea',
    },
    // Add new booking fields here.

    // A random code from the booking form, one per form. When the same form is sent twice (a double
    // click, or a retry after the answer got lost), the second send finds this code and gets the first
    // booking back instead of saving a second one. unique: the database refuses the same code twice.
    {
      name: 'requestId',
      type: 'text',
      unique: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Filled in by the booking form. It stops the same form from saving two bookings.',
      },
    },
  ],
}
