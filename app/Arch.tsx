import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

// Gold has a strong red-blue difference. Mask the neutral checkerboard
// during rendering so the supplied calligraphy stays intact.
export function Inscription() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className="inscription" viewBox="40 397 1120 408" role="img"
      aria-label="بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ">
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  7 0 -7 1 -1.27"/>
        </filter>
      </defs>
      <image href="/ornaments/muslim.jpg" width="1200" height="1200" filter={'url(#'+id+')'}/>
    </svg>
  )
}

function GoldFrame() {
  const id = 'gold' + useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <div className="gold-frame" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id={id} colorInterpolationFilters="sRGB">
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  6 0 -6 1 -1.3" />
          </filter>
        </defs>
      </svg>
      <div className="gold-arch" style={{filter: 'url(#' + id + ')'}} />
    </div>
  )
}

function Lights() {
  return <svg className="festoon" viewBox="0 0 360 62" aria-hidden="true">
    {[0,1].map(row => <g key={row} transform={row ? 'translate(360 0) scale(-1 1)' : undefined}>
      <path d="M0 4 Q140 74 360 16" fill="none" stroke="currentColor" strokeWidth=".85"/>
      {Array.from({length:17}, (_,i) => {
        const t=(i+.5)/17
        return <g key={i} transform={`translate(${280*t+80*t*t} ${4+140*t-128*t*t})`}>
          <path d="M0 0v4" stroke="currentColor" strokeWidth="1.4"/>
          <circle cy="5" r="2.6" style={{transitionDelay:(i*52+row*120)+'ms'}}/>
        </g>
      })}
    </g>)}
  </svg>
}

type Kind = 'intro' | 'countdown' | 'verse' | 'event' | 'closing'
export default function Arch({kind,children}: {kind: Kind; children: ReactNode}) {
  const frame = useRef<HTMLElement>(null)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    const node = frame.current
    if (!node || kind === 'intro') return
    if (!window.IntersectionObserver) { setLit(true); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setLit(true)
        observer.disconnect()
      }
    }, {root: node.closest('.letter'), rootMargin:'0px 0px -16% 0px'})
    observer.observe(node)
    return () => observer.disconnect()
  }, [kind])
  return <section ref={frame} className={'arch '+kind+(lit?' lit':'')}>
    {kind !== 'intro' && <Lights/>}
    <div className="arch-body">
      {kind==='intro' && <><GoldFrame/><img className="chandelier" src="/ornaments/jummer.png" alt=""/></>}
      <div className="frame-text">{children}</div>
    </div>
  </section>
}
