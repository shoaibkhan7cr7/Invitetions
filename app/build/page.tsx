import Studio from '../Studio'

export const metadata = { title: 'Mehraab • Invitation builder' }

export default async function Builder({searchParams}: {searchParams: Promise<{style?: string}>}) {
  const style = (await searchParams).style
  const design = style === 'gulbahar' || style === 'curtain' || style === 'royal' || style === 'navy-lantern' || style === 'navy-floral' || style === 'navy-stage' ? style : 'mehraab'
  return <Studio key={design} design={design} />
}

