import { identify, lookup, save, markOpen, opens } from '../../../store'
import { readCard, slug as cardSlug } from '../../../model'
type Context = { params: Promise<{ slug: string }> }
function fail(error: string, status = 400) {
  return Response.json({ error }, { status })
}
export async function PUT(request: Request, ctx: Context) {
  const { slug } = await ctx.params
  const owner = await identify(request)
  if (!owner) return fail('Check your publishing configuration or sign in again.', 401)
  const body = await request.text()
  if (body.length > 100000) return fail('Please shorten your invitation.')
  let card
  try {
    card = readCard(JSON.parse(body))
  } catch {
    return fail('Check the invitation details and dates.')
  }
  if (cardSlug(card) !== slug) return fail('Check your link.')
  if (!(await save(slug, owner, card))) return fail('This link is taken. Pick another in step 5.', 409)
  return Response.json({ slug })
}
export async function GET(request: Request, ctx: Context) {
  const { slug } = await ctx.params
  const owner = await identify(request)
  if (!owner || (await lookup(slug))?.owner !== owner) return fail('Access denied', 403)
  return Response.json(await opens(slug), { headers: { 'Cache-Control': 'no-store' } })
}
export async function POST(request: Request, ctx: Context) {
  const { slug } = await ctx.params
  const id = await request.text()
  if (
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id) ||
    !(await lookup(slug))
  )
    return fail('Invalid link')
  await markOpen(slug, id)
  return new Response(null, { status: 204 })
}
