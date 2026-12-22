import Link from 'next/link'
import { ArrowUpRight, ArrowRight, Flower2, Heart, Globe2, Sparkles } from 'lucide-react'
import { designs } from './designs'
import './landing.css'

export const metadata = {
  title: 'Mehraab • A beautiful beginning',
  description: 'Explore digital invitation designs. Make it yours with personal details, music and guest links.',
}

export default function Home() {
  return <div className="landing">
    <header className="lp-header">
      <Link href="/" className="lp-brand"><Flower2 strokeWidth={1.2} />Mehraab<span>INVITATIONS</span></Link>
      <div className="lp-header-links"><a href="#designs">Explore designs</a><Link className="lp-link" href="/build?style=mehraab">Open builder <ArrowUpRight size={16} /></Link></div>
    </header>
    <main>
      <section className="lp-hero">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow"><span /> FOR THE MOMENTS THAT MATTER</p>
          <h1>Every celebration<br />begins with<br /><em>an invitation.</em></h1>
          <p className="lp-intro">Something personal. Something beautiful. Bring your loved ones together with a digital invitation that feels like you.</p>
          <a className="lp-cta" href="#designs">Find your invitation <ArrowRight size={18} /></a>
          <p className="lp-hero-note">Your words. Your colours. Your kind of celebration.</p>
        </div>
      </section>
      <div className="lp-ribbon"><span><Heart size={17} /> Personal guest invitations</span><span><Globe2 size={17} /> English · हिन्दी · اردو</span><span><Sparkles size={17} /> Music & little surprises</span></div>
      <section id="designs" className="lp-collection">
        <div className="lp-section-heading"><div><p className="lp-eyebrow">THE COLLECTION</p><h2>Find your <em>beginning.</em></h2></div><p>Choose a design, then make every detail yours.</p></div>
        <div className="lp-design-grid">
          {designs.map(design => <article className="lp-design" key={design.id}>
            <Link href={design.href} className="lp-design-image" aria-label={'Customize ' + design.name}>
              <img className="lp-cover" src={design.image} alt={design.name + " cover"} />
              <span className="lp-design-tag">{design.category}</span>
              <span className="lp-design-arrow"><ArrowUpRight /></span>
            </Link>
            <div className="lp-design-info"><h3>{design.name}</h3><div className="lp-swatches" aria-label="Five colour palettes">{design.colors.map(color => <span key={color} style={{background:color}} />)}</div></div>
            <p>{design.description}</p>
            <Link className="lp-text-link" href={design.href}>Make it yours <ArrowRight size={17} /></Link>
          </article>)}
        </div>
      </section>
      <section className="lp-how"><p className="lp-eyebrow">FROM AN IDEA TO AN INVITATION</p><h2>A few details.<br /><em>A very personal welcome.</em></h2><div className="lp-steps">
        {[['01','Choose your design','Find the look that feels right for your celebration.'],['02','Tell your story','Add your names, functions, venue and personal touches.'],['03','Bring everyone together','Preview your invitation and create a link for your guests.']].map(([n,title,body])=><div key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></div>)}
      </div></section>
    </main>
    <footer className="lp-footer"><Link className="lp-brand" href="/">Mehraab</Link><span>For your happily ever after.</span><a href="#designs">Explore the collection <ArrowUpRight size={16}/></a></footer>
  </div>
}
