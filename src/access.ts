// Access rules shared by the public collections and private booking records.
import type { Access, PayloadRequest } from 'payload'

export const isEditor = ({ req }: { req: PayloadRequest }): boolean => req.user?.collection === 'users'
export const editorsOnly: Access = isEditor
export const anyone: Access = () => true
export const nobody: Access = () => false
export const publicContent = { read: anyone, create: editorsOnly, update: editorsOnly, delete: editorsOnly }
export const editorsOrOwnBookings: Access = ({ req }) => isEditor({ req })
