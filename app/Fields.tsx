import {
  ChevronDown,
  Play,
  Pause,
  Plus,
  Trash2,
  Music2,
  Users,
  BookOpen,
  Clock3,
  Copy,
  Send,
} from 'lucide-react'
import { useState } from 'react'
import {
  Card,
  Guest,
  blankGuest,
  themes,
  wording,
  occasions,
  languages,
  verses,
  eventTemplate,
  pair,
  slug,
  title,
  description,
  guestName,
  guestUrl,
  guestPhone,
  mapsUrl,
  whatsappNumber,
} from './model'
import { songs, useMusic } from './music'
import cover from '../download.png'

export function Field({
  label,
  value,
  set,
  optional = false,
  type = 'text',
  placeholder = '',
  area = false,
  onBlur,
}: {
  label: string
  value: string
  set: (s: string) => void
  optional?: boolean
  type?: string
  placeholder?: string
  area?: boolean
  onBlur?: () => void
}) {
  const props = {
    value,
    placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(e.target.value),
  }
  return (
    <label className="field">
      <span>
        {label}
        {optional && <small> (optional)</small>}
      </span>
      {area ? <textarea {...props} rows={3} /> : <input type={type} {...props} onBlur={onBlur} />}
    </label>
  )
}
export function Select({
  label,
  value,
  options,
  set,
}: {
  label: string
  value: string
  options: Record<string, string>
  set: (s: string) => void
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="select">
        <select value={value} onChange={(e) => set(e.target.value)}>
          {Object.entries(options).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <ChevronDown size={16} />
      </div>
    </label>
  )
}
function choices(items: string[]) {
  return Object.fromEntries(items.map((v) => [v, v]))
}
export type Edit = { c: Card; patch: (s: Partial<Card>) => void }
export function Mood({ c, patch, audio }: { audio: ReturnType<typeof useMusic> } & Edit) {
  return (
    <>
      <fieldset>
        <legend>Colour</legend>
        <div className="palette">
          {(Object.keys(themes) as (keyof typeof themes)[]).map((theme) => (
            <button key={theme} aria-label={theme} aria-pressed={theme === c.theme} onClick={() => patch({ theme })}>
              <span style={{ backgroundColor: themes[theme][0] }} />
            </button>
          ))}
        </div>
        <em className="colour-name">{c.theme}</em>
      </fieldset>
      <div className="mood-options">
        <Select
          label="Occasion"
          value={c.occasion}
          options={choices(Object.keys(occasions))}
          set={(s) => patch({ occasion: s as Card['occasion'] })}
        />
        <p>Your functions are added further down.</p>
        <Select
          label="Wording"
          value={c.faith}
          options={{ ...choices(Object.keys(wording)), Neutral: 'No religious wording' }}
          set={(s) => patch({ faith: s as Card['faith'] })}
        />
        <p>The blessing, the opening line and the verse. Nothing is chosen for you.</p>
      </div>
      <Field
        label="An opening line"
        optional
        value={c.opening}
        set={(opening) => patch({ opening })}
        placeholder="The line your family’s cards open with"
      />
      <div>
        <div className="labelrow">
          <b>Background music</b>
          <span className="trackpick">
            Change track <ChevronDown size={14} />
            <select
              aria-label="Change track"
              value={c.track}
              onChange={(e) => {
                audio.stop()
                patch({ track: Number(e.target.value) })
              }}
            >
              {songs.map((song, i) => (
                <option key={song} value={i}>
                  {song}
                </option>
              ))}
            </select>
          </span>
        </div>
        <div className="player">
          <button
            aria-label={audio.playing ? 'Pause track' : 'Play track'}
            disabled={c.track === 13}
            onClick={audio.toggle}
          >
            {c.track === 13 ? <Music2 /> : audio.playing ? <Pause /> : <Play />}
          </button>
          <div>
            <b>{songs[c.track]}</b>
            <small>{c.track === 13 ? 'Silent invitation' : 'Instrumental'}</small>
          </div>
          <div className={'wave ' + (audio.playing ? 'playing' : '')} aria-hidden>
            {Array.from({ length: 65 }, (_, i) => (
              <i
                key={i}
                style={{
                  height: 4 + ((i * 47) % 19) * (1 + Math.sin((i + c.track) * 0.31) * 0.65) + 'px',
                  animationDelay: -(i % 8) * 0.15 + 's',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
export function Names({ c, patch }: Edit) {
  return (
    <>
      <Field label="Groom’s name" value={c.first} set={(first) => patch({ first })} />
      <Field label="Bride’s name" value={c.second} set={(second) => patch({ second })} />
      <Field
        label="Short names"
        optional
        value={c.short}
        placeholder={pair(c)}
        set={(short) => patch({ short })}
      />
      <Field label="Groom’s family" optional value={c.familyA} set={(familyA) => patch({ familyA })} />
      <Field label="Bride’s family" optional value={c.familyB} set={(familyB) => patch({ familyB })} />
    </>
  )
}
export function Events({ c, patch }: Edit) {
  return (
    <>
      {c.events.map((event, i) => {
        const update = (key: keyof typeof event) => (value: string) =>
          patch({
            events: c.events.map((item, j) =>
              i === j ? { ...item, [key]: key === 'hours' ? Number(value) : value } : item,
            ),
          })
        return (
          <div key={i} className="groupbox">
            <div className="labelrow">
              <b>Function {i + 1}</b>
              {c.events.length > 1 && (
                <button
                  aria-label="Remove function"
                  onClick={() => patch({ events: c.events.filter((_, j) => i !== j) })}
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>
            <Field
              label="Function name"
              value={event.name}
              placeholder={c.occasion}
              set={update('name')}
            />
            <Field label="A line about it" optional value={event.note} set={update('note')} />
            <div className="when">
              <Field
                label="Date and time (IST)"
                type="datetime-local"
                value={event.when}
                set={update('when')}
              />
              <Field
                label="Hours"
                type="number"
                value={event.hours ? String(event.hours) : ''}
                set={update('hours')}
              />
            </div>
            <Field label="Venue" value={event.venue} set={update('venue')} />
            <Field label="Address" value={event.address} set={update('address')} />
            <Field
              label="Google Maps link"
              type="url"
              optional
              value={event.maps}
              placeholder="https://maps.app.goo.gl/…"
              set={update('maps')}
            />
            <p className="hint">Google Maps link is optional. Leave it blank to use the venue and address for directions.</p>
            {event.maps.trim() && !mapsUrl(event.maps) && <p className="hint" role="alert">Enter a valid https:// link, or clear this field.</p>}
            <Field
              label="Second calendar date"
              optional
              value={event.alternate}
              placeholder="Enter the date as it should appear"
              set={update('alternate')}
            />
          </div>
        )
      })}
      <button
        className="outline"
        disabled={c.events.length >= 50}
        onClick={() => patch({ events: [...c.events, { ...eventTemplate }] })}
      >
        <Plus />
        Add another function
      </button>
    </>
  )
}
export function Sections({ c, patch }: Edit) {
  const rows = [
    ['countdown', 'Countdown', 'Time until the first function', Clock3],
    ['verse', 'A verse', 'Choose a reading or add your own', BookOpen],
    ['families', 'Family names', 'Show family names below the couple', Users],
  ] as const
  return (
    <>
      {rows.map(([key, label, note, Icon]) => (
        <div key={key}>
          <button
            role="switch"
            aria-checked={c[key]}
            className="toggle"
            onClick={() => patch({ [key]: !c[key] })}
          >
            <Icon />
            <span>
              {label}
              <small>{note}</small>
            </span>
            <i />
          </button>
          {key === 'verse' && c.verse && (
            <div className="groupbox">
              <Select
                label="Verse inspiration"
                value={c.source}
                options={{
                  '': 'Choose a source',
                  ...choices(Object.keys(verses)),
                  Custom: 'My own text',
                }}
                set={(source) => patch({ source })}
              />
              {c.source === 'Custom' ? (
                <Field
                  label="Verse"
                  area
                  value={c.customVerse}
                  set={(customVerse) => patch({ customVerse })}
                />
              ) : (
                c.source && <p>Adapted wording · {verses[c.source as keyof typeof verses]?.[0]}</p>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  )
}
export function Social({ c, patch, locked }: Edit & { locked: boolean }) {
  const [editing, setEditing] = useState(false)
  return (
    <>
      <div className="snippet">
        <img alt="" src={c.design === 'gulbahar' ? '/ornaments/gulbahar.jpg' : cover.src} />
        <div>
          <b>{title(c)}</b>
          <p>{description(c)}</p>
        </div>
      </div>
      <label className="field">
        <span>Title <small>{c.title.trim() ? '(custom)' : '(automatic)'}</small></span>
        <input value={editing ? c.title : title(c)}
          placeholder={title({ ...c, title: '' })}
          onFocus={() => setEditing(true)}
          onBlur={() => setEditing(false)}
          onChange={e => patch({ title: e.target.value })} />
      </label>
      <Field
        label="Preview text"
        optional
        area
        value={c.description}
        placeholder={description({ ...c, description: '' })}
        set={(description) => patch({ description })}
      />
      {locked ? (
        <p>Published at /i/{slug(c)}</p>
      ) : (
        <Field
          label="Invitation link · /i/"
          optional
          value={c.slug}
          placeholder={slug({ ...c, slug: '' })}
          set={(slug) => patch({ slug: slug.toLowerCase() })}
        />
      )}
    </>
  )
}
export function Guests({
  guests,
  setGuests,
  base,
  seen,
  copy,
  bulk,
  write,
}: {
  bulk: string
  write: (text: string) => void
  guests: Guest[]
  setGuests: (list: Guest[]) => void
  base: string
  seen: string[]
  copy: (s: string) => void
}) {
  const [defaults, change] = useState(blankGuest)
  function add(lines: string[]) {
    const extra = lines.map((line) => {
      const [name, phone = ''] = line.split(',')
      return { ...defaults, name: name.trim(), phone: guestPhone(phone), id: crypto.randomUUID() }
    })
    setGuests([...guests, ...extra])
    if (lines.some((line) => line.trim())) write('')
  }
  const langs = { auto: 'Automatic', ...languages }
  return (
    <>
      <div className="twins">
        <Select
          label="Honorific"
          value={defaults.prefix}
          options={{ '': 'None', ...choices(['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Mr. & Mrs.']) }}
          set={(prefix) => change({ ...defaults, prefix })}
        />
        <Field
          label="After the name"
          value={defaults.suffix}
          set={(suffix) => change({ ...defaults, suffix })}
        />
      </div>
      <Select
        label="Language for new guests"
        options={langs}
        value={defaults.lang}
        set={(lang) => change({ ...defaults, lang: lang as Guest['lang'] })}
      />
      <div className="guest-paste">
        <Field label="Paste a list" area value={bulk} set={write}
          placeholder={'Full name, 98765 43210\nFull name, 98765 43210'} />
        <p className="hint">One guest per line. The phone number after the comma is optional.
          We add +91 to 10-digit numbers. Include the country code for other countries.
          After publishing, use Send to open their WhatsApp chat or copy their link.</p>
        <button
          className="outline"
          disabled={!bulk.trim()}
          onClick={() => add(bulk.split('\n').filter((s) => s.trim()))}
        >
          Add these guests
        </button>
      </div>
        <button className="outline guest-single" onClick={() => add([''])}>
          <Plus />
          Add one guest
        </button>
      {guests.map((g, i) => {
        const set = (values: Partial<Guest>) =>
          setGuests(guests.map((item) => (item.id === g.id ? { ...item, ...values } : item)))
        const number = whatsappNumber(g.phone)
        const url = guestUrl(base, g)
        return (
          <div className="groupbox" key={g.id}>
            <div className="labelrow">
              <b>
                Guest {i + 1} {seen.includes(g.id) && ' · Opened'}
              </b>
              <button
                aria-label="Remove guest"
                onClick={() => setGuests(guests.filter((item) => item.id !== g.id))}
              >
                <Trash2 size={17} />
              </button>
            </div>
            <div className="twins">
              <Field label="Full name" value={g.name} set={(name) => set({ name })} />
              <Field label="Phone number" optional type="tel" placeholder="98765 43210"
                value={g.phone} set={(phone) => set({ phone })}
                onBlur={() => set({phone: guestPhone(g.phone)})} />
            </div>
            {g.phone.trim() && !number && <p className="hint">Check the number and country code to enable Send.</p>}
            <div className="twins">
              <Field label="Prefix" value={g.prefix} set={(prefix) => set({ prefix })} />
              <Field label="Suffix" value={g.suffix} set={(suffix) => set({ suffix })} />
              <Select
                label="Language"
                options={langs}
                value={g.lang}
                set={(lang) => set({ lang: lang as Guest['lang'] })}
              />
            </div>
            {base && g.name.trim() && (
              <div className="flex flex-wrap gap-3">
                <button className="outline" onClick={() => copy(url)}>
                  <Copy />
                  Copy link
                </button>
                {number && (
                  <a
                    className="outline"
                    target="_blank"
                    rel="noreferrer"
                    href={
                      'https://wa.me/' +
                      number +
                      '?text=' +
                      encodeURIComponent(guestName(g) + ', ' + url)
                    }
                  >
                    <Send />
                    Send
                  </a>
                )}
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}
