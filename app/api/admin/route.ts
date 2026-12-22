import { adminInvitations, adminUpdate, isAdmin } from '../../store'
import { readCard, slug as cardSlug } from '../../model'

export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'no-store' }

export async function GET(request: Request) {
  if (!(await isAdmin(request))) return Response.json({ error: 'Admin access required.' }, { status: 403, headers })
  try {
    return Response.json(await adminInvitations(), { headers })
  } catch {
    return Response.json({ error: 'Unable to load invitations.' }, { status: 500, headers })
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin(request))) return Response.json({ error: 'Admin access required.' }, { status: 403, headers })
  try {
    const body = await request.text()
    if (body.length > 100000) throw Error('Too large')
    const input = JSON.parse(body)
    const card = readCard(input.card)
    if (typeof input.slug !== 'string' || cardSlug(card) !== input.slug) throw Error('Invalid link')
    if (!(await adminUpdate(input.slug, card))) return Response.json({ error: 'Invitation not found.' }, { status: 404, headers })
    return Response.json({ ok: true }, { headers })
  } catch {
    return Response.json({ error: 'Check the invitation details and dates.' }, { status: 400, headers })
  }
}
