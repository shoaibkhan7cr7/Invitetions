import { createClient } from '@supabase/supabase-js'
import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, writeFile, link, rename, rm, readdir } from 'node:fs/promises'
import path from 'node:path'
import { Card, validSlug } from './model'

const root = path.join(process.cwd(), '.local-cards')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY
const db =
  url && key
    ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    : null
const local = !process.env.VERCEL && !url && !key && !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
type RecordData = { owner: string; card: Card }
function folder(slug: string) {
  if (!local || !validSlug.test(slug) || slug.length > 70) throw Error('Invalid local configuration')
  return path.join(root, 'invite-' + slug)
}
export async function identify(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer /, '')
  if (!token) return null
  if (db) return (await db.auth.getUser(token)).data.user?.id
  return local && /^[a-f0-9-]{36}$/i.test(token)
    ? createHash('sha256').update(token).digest('hex')
    : null
}
export async function isAdmin(request: Request) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!db || !email || !token) return false
  const { data, error } = await db.auth.getUser(token)
  return !error && !!data.user?.email_confirmed_at && data.user.email?.toLowerCase() === email
}
export async function adminInvitations() {
  if (!db) throw Error('Admin storage is unavailable')
  const { data, error } = await db.from('invitations').select('slug,card').order('slug').limit(500)
  if (error) throw error
  return data
}
export async function adminUpdate(slug: string, card: Card) {
  if (!db || !validSlug.test(slug) || slug.length > 70) return false
  const { data, error } = await db.from('invitations').update({ card }).eq('slug', slug).select('slug').maybeSingle()
  if (error) throw error
  return !!data
}
export async function lookup(slug: string): Promise<RecordData | null> {
  if (!validSlug.test(slug) || slug.length > 70) return null
  if (db) {
    const { data, error } = await db
      .from('invitations')
      .select('owner,card')
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw error
    return data
  }
  try {
    return JSON.parse(await readFile(path.join(folder(slug), 'card.json'), 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw error
  }
}
export async function save(slug: string, owner: string, card: Card) {
  const previous = await lookup(slug)
  if (previous && previous.owner !== owner) return false
  if (db) {
    const table = db.from('invitations')
    const { error } = previous
      ? await table.update({ card }).eq('slug', slug).eq('owner', owner)
      : await table.insert({ slug, owner, card })
    if (error?.code === '23505') return false
    if (error) throw error
    return true
  }
  const dir = folder(slug)
  await mkdir(dir, { recursive: true })
  const file = path.join(dir, 'card.json')
  const temp = path.join(dir, randomUUID() + '.tmp')
  await writeFile(temp, JSON.stringify({ owner, card }))
  try {
    // First publication reserves the slug atomically. Edits replace a complete file.
    if (previous) await rename(temp, file)
    else await link(temp, file)
    return true
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false
    throw error
  } finally {
    await rm(temp, { force: true })
  }
}
export async function markOpen(slug: string, id: string) {
  if (db) {
    const { error } = await db.from('guest_opens').upsert({ slug, id }, { ignoreDuplicates: true })
    if (error) throw error
  } else {
    await writeFile(path.join(folder(slug), id + '.open'), '')
  }
}
export async function opens(slug: string) {
  if (db) {
    const { data, error } = await db.from('guest_opens').select('id').eq('slug', slug)
    if (error) throw error
    return data.map((row) => row.id)
  }
  return (await readdir(folder(slug))).filter((f) => f.endsWith('.open')).map((f) => f.slice(0, -5))
}
