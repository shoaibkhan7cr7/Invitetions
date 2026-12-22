'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Card, occasions } from '../model'
import { designs } from '../designs'

type Entry = { slug: string; card: Card }
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
const client = url && key ? createClient(url, key) : null
const retryKey = 'mehraab:admin-email-retry-after'
const emailRetryEstimate = 60 * 60 * 1000

export default function Admin() {
  const [email, setEmail] = useState('')
  const [access, setAccess] = useState('')
  const [entries, setEntries] = useState<Entry[]>([])
  const [selected, setSelected] = useState<Entry | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [retryUntil, setRetryUntil] = useState(0)
  const [now, setNow] = useState(0)
  const options = useMemo(() => Object.keys(occasions), [])
  const load = useCallback(async (token: string) => {
    try {
      const response = await fetch('/api/admin', { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' })
      if (!response.ok) { setEntries([]); setMessage('Admin access unavailable for this account.'); return }
      setEntries(await response.json())
      setMessage('')
    } catch { setMessage('Could not load invitations. Please try again.') }
  }, [])
  useEffect(() => {
    if (!client) return
    const { data } = client.auth.onAuthStateChange((_, session) => {
      const token = session?.access_token || ''
      setAccess(token)
      if (!token) { setEntries([]); setSelected(null) }
    })
    return () => data.subscription.unsubscribe()
  }, [])
  useEffect(() => { if (access) void load(access) }, [access, load])
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(retryKey))
      if (Number.isFinite(saved) && saved > Date.now()) setRetryUntil(saved)
    } catch { /* The countdown still works until this page is closed. */ }
  }, [])
  useEffect(() => {
    if (!retryUntil) return
    const tick = () => setNow(Date.now())
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [retryUntil])
  async function signIn(event: React.FormEvent) {
    event.preventDefault()
    if (!client) return
    setBusy(true)
    try {
      const { error } = await client.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: location.origin + '/admin' } })
      if (error && (error.status === 429 || /rate.limit/i.test(error.message))) {
        const until = Date.now() + emailRetryEstimate
        setNow(Date.now())
        setRetryUntil(until)
        try { localStorage.setItem(retryKey, String(until)) } catch { /* Storage is optional. */ }
        setMessage('Email limit reached. Please try again later.')
      } else {
        setMessage(error ? error.message : 'Check your email for your sign-in link.')
        if (!error) {
          setRetryUntil(0)
          try { localStorage.removeItem(retryKey) } catch { /* Storage is optional. */ }
        }
      }
    } catch {
      setMessage('Could not send the sign-in link. Check your connection and try again.')
    } finally { setBusy(false) }
  }
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (!selected) return
    setBusy(true)
    try {
      const response = await fetch('/api/admin', { method: 'PUT', headers: { Authorization: 'Bearer ' + access, 'Content-Type': 'application/json' }, body: JSON.stringify(selected) })
      if (!response.ok) { const result = await response.json(); setMessage(result.error || 'Unable to save.'); return }
      setEntries(old => old.map(item => item.slug === selected.slug ? selected : item))
      setMessage('Invitation updated.')
    } catch { setMessage('Unable to save. Please try again.') } finally { setBusy(false) }
  }
  function patch(change: Partial<Card>) { setSelected(old => old ? { ...old, card: { ...old.card, ...change } } : old) }
  const remaining = Math.max(0, Math.ceil((retryUntil - now) / 1000))
  const countdown = [Math.floor(remaining / 3600), Math.floor((remaining % 3600) / 60), remaining % 60].map(value => String(value).padStart(2, '0')).join(':')
  return <main className="admin-shell">
    <header><a href="/">Mehraab</a><span>Admin</span>{access && <button className="admin-link" onClick={() => client?.auth.signOut()}>Sign out</button>}</header>
    <section><p className="admin-eyebrow">MEHRAAB STUDIO</p><h1>Cards &amp; invitations</h1><p>Manage published invitations and choose a card design.</p>
      {!client && <p role="alert">Admin sign-in is not configured yet.</p>}
      {client && !access && <form className="admin-login" onSubmit={signIn}><label>Admin email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label><button disabled={busy}>Email sign-in link</button></form>}
      {access && <div className="admin-layout"><div><h2>Published invitations</h2>{entries.length === 0 && <p>No invitations to show.</p>}
        {entries.map(item => <button className="admin-entry" key={item.slug} onClick={() => { setSelected(item); setMessage('') }}><strong>{item.card.first} &amp; {item.card.second}</strong><span>{item.slug}</span></button>)}
      </div>{selected && <form className="admin-editor" onSubmit={save}><h2>Edit invitation</h2>
        <label>Groom’s name<input required value={selected.card.first} onChange={e => patch({ first: e.target.value })}/></label>
        <label>Bride’s name<input required value={selected.card.second} onChange={e => patch({ second: e.target.value })}/></label>
        <label>Occasion<select value={selected.card.occasion} onChange={e => patch({ occasion: e.target.value as Card['occasion'] })}>{options.map(option => <option key={option}>{option}</option>)}</select></label>
        <label>Card design<select value={selected.card.design} onChange={e => patch({ design: e.target.value as Card['design'] })}>{designs.map(design => <option value={design.id} key={design.id}>{design.name}</option>)}</select></label>
        <div className="admin-buttons"><button disabled={busy}>Save changes</button><a href={'/i/' + selected.slug} target="_blank" rel="noreferrer">Open invitation</a></div>
      </form>}</div>}
      {message && <p role="status" className="admin-message">{message}</p>}
      {!access && retryUntil > 0 && now > 0 && <div className="admin-retry">
        <strong>{remaining > 0 ? 'Estimated time before trying again' : 'You can try again'}</strong>
        {remaining > 0 && <span className="admin-countdown" aria-label="Estimated wait time">{countdown}</span>}
        <small>This is an estimate. Supabase does not provide the exact reset time.</small>
      </div>}
    </section>
  </main>
}
