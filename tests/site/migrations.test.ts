import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const registry = readFileSync(new URL('../../src/migrations/index.ts', import.meta.url), 'utf8')
const migration = readFileSync(new URL('../../src/migrations/20261223_230000_bayana_model.ts', import.meta.url), 'utf8')

describe('Bayana database migration', () => {
  it('is registered after the starter schema history', () => {
    expect(registry).toContain("name: '20261223_230000_bayana_model'")
    expect(registry.indexOf("name: '20261223_230000_bayana_model'")).toBeGreaterThan(registry.indexOf("name: '20261004_222941_members_area'"))
  })
  it('creates the Bayana collections and removes the old demo tables', () => {
    for (const table of ['instructors', 'workshop_sessions', 'blog_posts', 'blog_posts_rels', 'workshops_learning_outcomes']) expect(migration).toContain(`CREATE TABLE "${table}"`)
    for (const table of ['clinics', 'time_slots', 'repairs', 'members']) expect(migration).toContain(`DROP TABLE IF EXISTS "${table}"`)
    expect(migration).toContain('"workshop_session_id"')
    expect(migration).toContain('"first_name"')
    expect(migration).toContain('"last_name"')
  })
})
