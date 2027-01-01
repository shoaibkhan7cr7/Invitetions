'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { designs } from './designs'

export default function CoverGallery() {
  const [index, select] = useState(0)
  const start = useRef<{x:number; y:number} | null>(null)
  const design = designs[index]
  function move(delta:number) {
    select(i => (i + delta + designs.length) % designs.length)
  }
  return <section className={'cover-gallery tone-' + design.id} tabIndex={0}
    aria-label="Invitation design preview" aria-roledescription="carousel"
    onKeyDown={e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      move(e.key === 'ArrowRight' ? 1 : -1)
    }}
    onPointerDown={e => {
      if ((e.target as HTMLElement).closest('button,a') || !e.isPrimary) return
      start.current = {x:e.clientX,y:e.clientY}
      e.currentTarget.setPointerCapture(e.pointerId)
    }}
    onPointerCancel={() => { start.current = null }}
    onPointerUp={e => {
      const origin = start.current
      start.current = null
      if (!origin) return
      const dx=e.clientX-origin.x, dy=e.clientY-origin.y
      if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.3) move(dx<0 ? 1 : -1)
    }}>
    <div className="cover-copy" aria-live="polite">
      <p className="cover-kicker">Wedding invitations</p>
      <h1>{design.name}</h1>
      <p className="cover-description">{design.description}</p>
      <Link className="cover-action" href={design.href}>Ye card banayein <ArrowRight size={18}/></Link>
    </div>
    <div className="cover-portrait"><img key={design.id} src={design.image} alt={design.name+' invitation cover'} draggable={false}/></div>
    <div className="cover-controls">
      <button aria-label="Previous design" onClick={()=>move(-1)}><ArrowLeft size={18}/></button>
      <span>{String(index+1).padStart(2,'0')} / {String(designs.length).padStart(2,'0')}</span>
      <button aria-label="Next design" onClick={()=>move(1)}><ArrowRight size={18}/></button>
    </div>
  </section>
}

