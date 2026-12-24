'use client'
import { useState, useEffect, useRef } from 'react'
import { motion, MotionConfig } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  CloudCheck,
  Eye,
  Flower2,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Check,
  Copy,
  ExternalLink,
  UserRound,
  RefreshCw,
} from 'lucide-react'
import { createClient } from '@supabase/supabase-js'
import { Guest, Card, guestName, initial, issue, sample, slug } from './model'
import { Mood, Names, Events, Sections, Social, Guests, Field } from './Fields'
import { useMusic } from './music'
import Invitation from './Invitation'
import Botanical from './Botanical'
import { designs } from './designs'

const steps = [
  ['Set the', 'mood', 'The card’s palette, its music, and the occasion it speaks for.'],
  ['Their', 'names', 'Enter your names as you’d like them to appear.'],
  ['The', 'functions', 'Add the date and place for each celebration.'],
  ['Inside the', 'card', 'Choose what your guests will see when they open the doors.'],
  ['WhatsApp', 'preview', 'Personalize the message shown with your link.'],
  ['By', 'name', 'Optional. Each guest gets a personal link with their name on the envelope. You can see which invitations have been opened. Your guest list stays in this browser and is never uploaded.'],
]
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const apiKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const auth = url && apiKey ? createClient(url, apiKey).auth : null
async function token() {
  if (auth) return (await auth.getSession()).data.session?.access_token
  let value = localStorage.getItem('mehraab:owner')
  if (!value) {
    value = crypto.randomUUID()
    localStorage.setItem('mehraab:owner', value)
  }
  return value
}
const key = 'invitation:studio:2'
export default function Studio({design: requested}: {design: Card['design']}) {
  const [c, setCard] = useState<Card>({...initial, design: requested})
  const design = c.design
  const selectedDesign = designs.find(item => item.id === design) ?? designs[0]
  const [guests, setGuests] = useState<Guest[]>([])
  const [published, setPublished] = useState('')
  const [seen, setSeen] = useState<string[]>([])
  const [ready, setReady] = useState(false)
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, notify] = useState('')
  const [step, go] = useState(1)
  const [replay, restart] = useState(0)
  const [muted, mute] = useState(false)
  const [guest, choose] = useState('')
  const [expanded, expand] = useState(false)
  const [email, setEmail] = useState('')
  const [signedIn, sign] = useState(false)
  const [showLinks, show] = useState(false)
  const [bulk, setBulk] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const picker = useRef<HTMLDialogElement>(null)
  const help = useRef<HTMLDialogElement>(null)
  const audio = useMusic(c.track)
  const person = guests.find((g) => g.id === guest)
  const base = published && ready ? location.origin + '/i/' + published : ''
  const edit = { c, patch: (change: Partial<Card>) => setCard((old) => ({ ...old, ...change })) }
  const [heading, accent, subtitle] = steps[step - 1]
  useEffect(() => {
    try {
      // Keep the old per-design drafts intact during migration.
      const raw = localStorage.getItem(key) ?? localStorage.getItem(requested + ':studio:1')
        ?? localStorage.getItem((requested === 'gulbahar' ? 'mehraab' : 'gulbahar') + ':studio:1')
      if (raw) {
        const draft = JSON.parse(raw)
        setCard({...draft.card, design})
        setGuests(draft.guests)
        setPublished(draft.published)
        setBulk(draft.bulk || '')
        go(draft.step || 1)
      } else setCard({...sample(), design})
    } catch {
      setCard({...sample(), design})
      notify('Your previous draft could not be read.')
    }
    setReady(true)
    const subscription = auth?.onAuthStateChange((_, session) => sign(!!session))
    return () => subscription?.data.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(key, JSON.stringify({ card: c, guests, published, bulk, step }))
      setSaved(true)
    } catch {
      setSaved(false)
    }
  }, [c, guests, published, bulk, step, ready])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 4800)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    if (expanded) dialog.current?.showModal()
    else dialog.current?.close()
  }, [expanded])
  async function refresh() {
    if (!published) return
    try {
      const response = await fetch('/api/invite/' + published, {
        headers: { Authorization: 'Bearer ' + (await token()) },
      })
      if (response.ok) setSeen(await response.json())
      else notify('Open status unavailable for this account.')
    } catch {
      notify('Could not refresh guest status.')
    }
  }
  useEffect(() => {
    if (step === 6 && published && (!auth || signedIn)) void refresh()
  }, [published, step, signedIn])
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      notify('Link copied')
    } catch {
      window.prompt('Copy this link', value)
    }
  }
  function navigate(to: number) {
    audio.stop()
    notify('')
    if (to > step) {
      for (let i = 1; i < to; i++) {
        const error = issue(c, i)
        if (error) {
          go(i)
          notify(error)
          window.scrollTo(0, 0)
          return
        }
      }
    }
    go(to)
    window.scrollTo(0, 0)
  }
  async function publish() {
    for (let i = 1; i <= 5; i++) {
      const message = issue(c, i)
      if (message) {
        navigate(i)
        notify(message)
        return
      }
    }
    if (bulk.trim()) return notify('Click Add these guests to include the pasted guests, or clear the list.')
    if (guests.some((g) => !g.name.trim()))
      return notify('Enter a name for each guest or remove empty rows.')
    setBusy(true)
    try {
      const access = await token()
      if (auth && !access) {
        const { error } = await auth.signInWithOtp({
          email,
          options: { emailRedirectTo: location.origin + '/build?style=' + design },
        })
        notify(error?.message || 'Check your email to sign in, then publish your saved draft.')
        return
      }
      const id = published || slug(c)
      const data = { ...c, slug: id }
      const result = await fetch('/api/invite/' + id, {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + access, 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!result.ok) {
        notify((await result.json()).error)
        return
      }
      setPublished(id)
      edit.patch({ slug: id })
      show(true)
      window.scrollTo(0, 0)
    } catch {
      notify('Unable to publish. Check the connection and try again.')
    } finally {
      setBusy(false)
    }
  }
  const preview = (
    <>
      <div className="live">
        <i />
        Live preview
        <i />
      </div>
      <div className="device">
        <Invitation
          key={design + replay + guest}
          card={c}
          guest={person ? guestName(person) : ''}
          language={person?.lang}
          muted={muted || audio.playing}
          onStart={audio.stop}
        />
      </div>
      <div className="controls">
        <button title="Replay" aria-label="Replay" onClick={() => restart(replay + 1)}>
          <RotateCcw />
        </button>
        <label>
          <UserRound />
          <span>{person?.name || 'Guest view'}</span>
          <ChevronDown />
          <select
            aria-label="Preview as guest"
            value={person?.id || ''}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Guest view</option>
            {guests.map((g) => (
              <option value={g.id} key={g.id}>
                {guestName(g)}
              </option>
            ))}
          </select>
        </label>
        <button
          title={muted ? 'Enable music' : 'Mute music'}
          aria-label={muted ? 'Enable music' : 'Mute music'}
          disabled={c.track === 13}
          onClick={() => {
            audio.stop()
            mute(!muted)
          }}
        >
          {muted || c.track === 13 ? <VolumeX /> : <Volume2 />}
        </button>
      </div>
    </>
  )
  return (
    <MotionConfig reducedMotion="user">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Mehraab home">
          <span>
            <Flower2 strokeWidth={1.3} />
          </span>
          {selectedDesign.name}
        </a>
        <div className="card-actions">
          <a href="/#designs">All cards</a>
          <button aria-label="Card help" aria-haspopup="dialog" onClick={() => help.current?.showModal()}>?</button>
        </div>
      </header>
      <dialog className="design-dialog" ref={help} aria-labelledby="help-title">
        <form method="dialog"><button aria-label="Close help"><X size={18}/></button></form>
        <h2 id="help-title">Card help</h2>
        <p>Use <b>Change card</b> to switch designs. Your invitation details and guest list stay with you when you change designs.</p>
        <p>Use <b>Preview</b> below the form to open the doors, scratch the date and read your invitation. Step 6 lets you add guests and publish.</p>
      </dialog>
      <dialog className="design-dialog" ref={picker} aria-labelledby="picker-title">
        <form method="dialog"><button aria-label="Close card picker"><X size={18}/></button></form>
        <h2 id="picker-title">Change card</h2>
        <p>Only the design changes. Your details and guest list stay the same.</p>
        {!saved && <p role="alert">This browser could not save your draft.</p>}
        <div className="design-options">
          {designs.map(item => (
            <a key={item.id} href={item.href} aria-current={design === item.id ? 'page' : undefined}
              onClick={e => {
                e.preventDefault()
                picker.current?.close()
                if (design === item.id) return
                window.history.replaceState(null, '', item.href)
                edit.patch({ design: item.id })
              }}>
              <img alt="" src={item.image}/>
              <span>{item.name}{design === item.id && <Check size={16} aria-label="Selected"/>}</span>
            </a>
          ))}
        </div>
      </dialog>
      <main className="workspace">
        <div className="editor">
          <div className="inner">
            <nav aria-label="Invitation progress">
              <span>
                {step} <span>of 6</span>
              </span>
              {steps.map(([a, b], i) => (
                <button
                  key={a}
                  aria-label={i === 5 ? 'Guests by name' : a + ' ' + b}
                  aria-current={step === i + 1 ? 'step' : undefined}
                  className={i < step ? 'done' : ''}
                  onClick={() => navigate(i + 1)}
                />
              ))}
            </nav>
            <div className="change-card-row">
              {!(step === 6 && design === 'curtain') && <img src={selectedDesign.image} alt={design === 'curtain' ? 'Red Curtain card' : ''} width="38" height="77" />}
              {design !== 'curtain' && <div><small>You are making</small><strong>{selectedDesign.name}</strong>
                <em>{design === 'gulbahar' ? 'the garden' : design === 'lavender' ? 'the floral arch' : 'the arch'}</em>
              </div>}
              <button className="outline" aria-haspopup="dialog" disabled={!ready || busy}
                onClick={() => picker.current?.showModal()}>Change card</button>
            </div>
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {step === 6 && design === 'curtain' ? <div className="selected-card-details">
                <img src={selectedDesign.image} alt="" />
                <div><p className="section-label">Card details</p><strong>{selectedDesign.name}</strong><span>{selectedDesign.description}</span></div>
              </div> : <p className="section-label">{['Colour and music','The couple','Celebrations','Card details','WhatsApp preview','Guests'][step-1]}</p>}
              <h1>
                {heading} <em>{accent}</em>
              </h1>
              <p className="subtitle">{subtitle}</p>
              <div className={step === 1 ? "fields mood" : "fields"}>
                {step === 1 && <Mood {...edit} audio={audio} />}
                {step === 2 && <Names {...edit} />}
                {step === 3 && <Events {...edit} />}
                {step === 4 && <Sections {...edit} />}
                {step === 5 && <Social {...edit} locked={!!published} />}
                {step === 6 && (
                  <>
                    {base && (
                      <div className="groupbox links">
                        <b>
                          {showLinks && <Check size={16} />}{' '}
                          {auth ? 'Published invitation' : 'Published locally'}
                        </b>
                        <p>{base}</p>
                        {!auth && (
                          <small>
                            These links work on this server. A public host is needed for guests on other
                            networks.
                          </small>
                        )}
                        <div className="flex gap-3 flex-wrap">
                          <a className="outline" href={base} target="_blank" rel="noreferrer">
                            <ExternalLink />
                            Open
                          </a>
                          <button className="outline" onClick={() => copy(base)}>
                            <Copy />
                            Copy
                          </button>
                          <button className="outline" onClick={refresh}>
                            <RefreshCw />
                            Status
                          </button>
                        </div>
                      </div>
                    )}
                    <Guests
                      guests={guests}
                      setGuests={setGuests}
                      base={base}
                      seen={seen}
                      copy={copy}
                      bulk={bulk}
                      write={setBulk}
                    />
                    <p className="hint">
                      Personal links include the guest’s name and language. Opening the envelope records
                      a link ID. A forwarded link can also count as opened.
                    </p>
                    {auth && !signedIn && (
                      <Field
                        type="email"
                        label="Email to sign in for publishing"
                        value={email}
                        set={setEmail}
                      />
                    )}
                    {auth && signedIn && <button onClick={() => auth.signOut()}>Sign out</button>}
                  </>
                )}
              </div>
            </motion.div>
            <span className="save">
              <CloudCheck size={18} />
              {saved ? 'Saved locally' : ready ? 'Saving unavailable' : 'Loading draft'}
            </span>
          </div>
            <footer className={step === 6 ? 'final-step' : undefined}>
              {step > 1 && (
                <button className="outline back" onClick={() => navigate(step - 1)}>
                  <ArrowLeft size={18} />
                  Back
                </button>
              )}
              <button
                className="outline preview-button"
                aria-haspopup="dialog"
                onClick={() => {
                  audio.stop()
                  expand(true)
                }}
              >
                <Eye />
                Preview
              </button>
              <button
                className="outline forward"
                disabled={!ready || busy}
                onClick={() => (step === 6 ? publish() : navigate(step + 1))}
              >
                {step < 6
                  ? 'Next'
                  : busy
                    ? 'Please wait…'
                    : auth && !signedIn
                      ? 'Email sign-in link'
                      : published
                        ? 'Update invitation'
                        : auth
                          ? 'Publish'
                          : 'Publish locally'}{' '}
                <ArrowRight size={18} />
              </button>
            </footer>
        </div>
        <aside className="stage">
          <Botanical />
          {!expanded && preview}
        </aside>
      </main>
      <dialog ref={dialog} className="stage fullscreen" onClose={() => expand(false)}>
        <button className="close" aria-label="Close preview" onClick={() => expand(false)}>
          <X />
        </button>
        {expanded && preview}
      </dialog>
      {notice && (
        <div className="notice" role="status">
          {notice}
        </div>
      )}
    </MotionConfig>
  )
}

