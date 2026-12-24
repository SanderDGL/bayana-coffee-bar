// Who may do what. Each collection picks one of these rules for reading, creating, changing and
// deleting its records, so every rule is written (and tested) once instead of in every collection.
import type { Access, FieldAccess, PayloadRequest } from 'payload'

// Is the person making this request a logged-in editor? Editors are the accounts in the "users"
// collection.
export const isEditor = ({ req }: { req: PayloadRequest }): boolean => req.user?.collection === 'users'

// For a whole collection: only editors.
export const editorsOnly: Access = isEditor

// For a single field inside a record that others may read: only editors see this field.
export const editorsOnlyField: FieldAccess = isEditor

// Everyone, logged in or not. Used for reading the public content of the website.
export const anyone: Access = () => true

// Nobody at all, not even an editor. Code on the server can still save these records itself.
export const nobody: Access = () => false

// The usual rule for website content: anyone may read it, only editors may change it.
export const publicContent = {
  read: anyone,
  create: editorsOnly,
  update: editorsOnly,
  delete: editorsOnly,
}
