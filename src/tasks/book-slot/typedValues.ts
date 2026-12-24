import type { BookingValues } from './createBooking'

export function typedValues(formData: FormData): BookingValues {
  const read = (name: string) => {
    const value = formData.get(name)
    return typeof value === 'string' ? value.trim() : ''
  }

  return {
    workshopSession: read('workshopSession'),
    firstName: read('firstName'),
    lastName: read('lastName'),
    email: read('email'),
    note: read('note'),
  }
}
