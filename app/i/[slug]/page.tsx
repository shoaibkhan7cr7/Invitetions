import { cache } from 'react'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { lookup } from '../../store'
import { title, description } from '../../model'
import Invitation from '../../Invitation'
import cover from '../../../download.png'

type Props = { params: Promise<{ slug: string }> }
export const dynamic = 'force-dynamic'
const read = cache(async (slug: string) => (await lookup(slug))?.card)
export async function generateMetadata({ params }: Props) {
  const c = await read((await params).slug)
  if (!c) return {}
  const h = await headers()
  const base = (h.get('x-forwarded-proto') || 'http') + '://' + h.get('host')
  return {
    title: title(c),
    description: description(c),
    robots: { index: false },
    openGraph: {
      title: title(c),
      description: description(c),
      images: [base + (c.design === 'navy-lantern' || c.design === 'navy-floral' || c.design === 'navy-stage' ? '/ornaments/' + c.design + '.jpg' : c.design === 'royal' ? '/ornaments/royal-cover.jpg' : c.design === 'gulbahar' ? '/ornaments/gulbahar.jpg' : cover.src)],
    },
  }
}
export default async function Page({ params }: Props) {
  const { slug } = await params
  const card = await read(slug)
  if (!card) notFound()
  return (
    <main className="guest-page">
      <Invitation card={card} published={slug} />
    </main>
  )
}

