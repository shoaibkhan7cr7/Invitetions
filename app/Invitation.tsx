'use client'
import { useEffect, useRef, useState } from 'react'
import { CalendarPlus, MapPin, RotateCcw, Volume2, VolumeX, KeyRound, Globe2 } from 'lucide-react'
import {
  Card,
  EventInfo,
  Lang,
  languages,
  wording,
  occasions,
  pair,
  dateOf,
  mapsUrl,
  verses,
  themes,
} from './model'
import { useMusic } from './music'
import Arch, { Inscription } from './Arch'
import { Floral } from './Floral'
import cover from '../download.png'

function calendar(e: EventInfo, name: string) {
  const start = dateOf(e).getTime()
  const stamp = (value: number) => new Date(value).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const clean = (s: string) => s.replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n')
  const data = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mehraab//Event//EN',
    'BEGIN:VEVENT',
    'UID:' + crypto.randomUUID() + '@mehraab',
    'DTSTAMP:' + stamp(Date.now()),
    'DTSTART:' + stamp(start),
    'DTEND:' + stamp(start + e.hours * 3600000),
    'SUMMARY:' + clean(name),
    'LOCATION:' + clean(e.venue + ' ' + e.address),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const a = document.createElement('a')
  a.download = 'invitation.ics'
  a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(data)
  a.click()
}
type Point = { x: number; y: number }

function Reveal({ label, unlock }: { label: string; unlock: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<(Point & { id: number }) | null>(null)
  const cursor = useRef({ x: 0, y: 168 })
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    const draw = canvas.current?.getContext('2d', { willReadFrequently: true })
    if (!draw) return
    const gradient = draw.createLinearGradient(0, 0, 540, 336)
    ;['#d5bb88','#f7ebcd','#dfc89f','#b69a61','#ead7ae'].forEach((color,i) => gradient.addColorStop(i/4,color))
    draw.globalCompositeOperation = 'source-over'
    draw.fillStyle = gradient
    draw.fillRect(0, 0, 540, 336)
    draw.globalCompositeOperation = 'destination-out'
    draw.lineCap = 'round'
    draw.lineWidth = 78
  }, [])

  function scratch(from: Point, to: Point) {
    const draw = canvas.current?.getContext('2d')
    if (!draw || Math.hypot(to.x - from.x, to.y - from.y) < 3) return
    draw.beginPath()
    draw.moveTo(from.x, from.y)
    draw.lineTo(to.x, to.y)
    draw.stroke()
    // Count actual erased area so retracing a stroke cannot unlock the card.
    const pixels = draw.getImageData(0, 0, 540, 336).data
    let erased = 0
    for (let i = 3; i < pixels.length; i += 16) erased += 4 * (255 - pixels[i])
    const coverage = Math.floor((100 * erased) / (255 * 540 * 336))
    if (coverage >= 40) unlock()
    else setPercent(coverage)
  }

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    return {
      id: e.pointerId,
      x: ((e.clientX - box.left) * 540) / box.width,
      y: ((e.clientY - box.top) * 336) / box.height,
    }
  }

  return (
    <>
      <canvas
        width="540"
        height="336"
        ref={canvas}
        tabIndex={0}
        aria-label={label}
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = point(e)
        }}
        onPointerMove={(e) => {
          if (drag.current?.id !== e.pointerId) return
          const next = point(e)
          scratch(drag.current, next)
          drag.current = next
        }}
        onLostPointerCapture={() => { drag.current = null }}
        onPointerCancel={() => { drag.current = null }}
        onPointerUp={() => { drag.current = null }}
        onKeyDown={(e) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
          e.preventDefault()
          const { x, y } = cursor.current
          const next = {
            x: Math.max(0, Math.min(540, x + (e.key === 'ArrowLeft' ? -45 : e.key === 'ArrowRight' ? 45 : 0))),
            y: Math.max(0, Math.min(336, y + (e.key === 'ArrowUp' ? -45 : e.key === 'ArrowDown' ? 45 : 0))),
          }
          scratch(cursor.current, next)
          cursor.current = next
        }}
      />
      {percent > 0 && <span className="progress" dir="ltr">{percent}% / 40%</span>}
    </>
  )
}

// Mount once per reveal. The canvas follows the date panel as the letter scrolls.
function DateConfetti() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const ctx = canvas.current?.getContext('2d')
    if (!ctx || motion.matches) {
      setDone(true)
      return
    }

    const colors = ['#b47c21', '#f2cb72', '#fff9e9', '#d4a044']
    const pieces = Array.from({ length: 36 }, (_, i) => ({
      side: i % 2 ? 1 : -1,
      spread: Math.random() * 590 - 100,
      rise: 210 + Math.random() * 330,
      spin: (Math.random() - 0.5) * 24,
      size: 7 + Math.random() * 7,
      delay: Math.random() * 100,
      duration: 950 + Math.random() * 520,
      color: colors[Math.floor(i / 2) % colors.length],
    }))
    const start = performance.now()
    let frame: number
    const draw = (now: number) => {
      ctx.clearRect(0, 0, 900, 720)
      if (motion.matches) return setDone(true)
      let active = false
      for (const p of pieces) {
        const t = (now - start - p.delay) / p.duration
        if (t >= 1) continue
        active = true
        if (t < 0) continue
        const x = 450 + p.side * (320 - p.spread * t * (2 - t))
        const y = 570 - 4 * p.rise * t * (1 - t) + 130 * t
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(t * p.spin)
        ctx.scale(Math.cos(t * 12), 1)
        ctx.globalAlpha = Math.min(1, (1 - t) * 3)
        ctx.fillStyle = p.color
        ctx.strokeStyle = '#a5732a88'
        ctx.fillRect(-p.size / 2, -p.size, p.size, 2 * p.size)
        ctx.strokeRect(-p.size / 2, -p.size, p.size, 2 * p.size)
        ctx.restore()
      }
      if (active) frame = requestAnimationFrame(draw)
      else setDone(true)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])
  return done ? null : (
    <canvas className="date-confetti" aria-hidden="true" ref={canvas} width={900} height={720} />
  )
}

export default function Invitation({
  card: c,
  published,
  guest = '',
  language = 'auto',
  muted = false,
  onStart,
}: {
  card: Card
  published?: string
  guest?: string
  language?: Lang | 'auto'
  muted?: boolean
  onStart?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [unlocked, setUnlocked] = useState(false)
  const [lang, setLang] = useState<Lang>('en')
  const [name, setName] = useState(guest)
  const [now, setNow] = useState(0)
  const music = useMusic(c.track)
  const scroll = useRef<HTMLDivElement>(null)
  const curtain = c.design === 'curtain'
  const navy = c.design === 'navy-lantern' || c.design === 'navy-floral' || c.design === 'navy-stage'
  const film = useRef<HTMLVideoElement>(null)
  const [revealed, setRevealed] = useState(false)
  function revealStage() {
    film.current?.pause()
    setRevealed(true)
  }
  useEffect(() => {
    if (!curtain || !open || revealed) return
    const timer = window.setTimeout(revealStage, 6500)
    return () => clearTimeout(timer)
  }, [curtain, open, revealed])
  useEffect(() => {
    const params = new URLSearchParams(published ? location.hash.slice(1) : '')
    const choice = params.get('lang') || language
    const locale = choice === 'auto' ? navigator.language.slice(0, 2) : choice
    setLang(locale === 'hi' || locale === 'ur' ? locale : 'en')
  }, [published, language])
  useEffect(() => {
    const params = new URLSearchParams(published ? location.hash.slice(1) : '')
    setName(params.get('name') || guest)
  }, [published, guest])
  useEffect(() => {
    if (!unlocked) return
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [unlocked])
  useEffect(() => {
    if (open && !muted) music.play()
    else music.stop()
  }, [muted, c.track, open])
  function start() {
    if (curtain) {
      const video = film.current
      if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) revealStage()
      else {
        video.currentTime = 0
        void video.play().catch(revealStage)
      }
    }
    onStart?.()
    if (!muted) music.play()
    setOpen(true)
    const id = new URLSearchParams(location.hash.slice(1)).get('id')
    if (published && id)
      void fetch('/api/invite/' + published, { method: 'POST', body: id }).catch(() => {})
  }
  const index = lang === 'hi' ? 1 : lang === 'ur' ? 2 : 0
  const t = (en: string, hi: string, ur: string) => [en, hi, ur][index]
  const eventList = [...c.events].sort((a, b) => a.when.localeCompare(b.when))
  const first = eventList[0]
  const date = (e: EventInfo) =>
    isFinite(+dateOf(e))
      ? dateOf(e).toLocaleString(lang + '-IN', {
          timeZone: 'Asia/Kolkata',
          dateStyle: 'long',
          timeStyle: 'short',
        }) + ' IST'
      : '—'
  const seconds = Math.floor((+dateOf(first) - now) / 1000)
  const [paper, ink, gold] = themes[c.theme]
  const occasion = occasions[c.occasion][index]
  const line = c.opening.trim() || wording[c.faith][index]
  if (c.design === 'royal') {
    return <div className={'invitation royal-card ' + (open ? 'is-open' : '')} lang={lang} dir={lang === 'ur' ? 'rtl' : 'ltr'}>
      <div className="royal-letter" ref={scroll} inert={!open}>
        <section className="royal-section royal-intro">
          <div className="royal-content">
            <small>{t('Together with their families', 'अपने परिवारों के साथ', 'اپنے اہل خانہ کے ساتھ')}</small>
            {name && <p>{t('Especially for', 'सप्रेम आमंत्रण', 'دعوتِ خاص')}<br/><strong>{name}</strong></p>}
            {line && <p>{line}</p>}
            <h2>{c.first}</h2>{c.families && c.familyA && <p>{c.familyA}</p>}<em>&amp;</em><h2>{c.second}</h2>{c.families && c.familyB && <p>{c.familyB}</p>}
            <p>{t('You are warmly invited to our', 'आप सादर आमंत्रित हैं', 'آپ کو دل سے دعوت ہے')}</p><h3>{occasion}</h3>
          </div>
        </section>
        <section className="royal-section royal-event"><div className="royal-content">
          {eventList.map((event, i) => <div key={i}>
            <h3>{event.name || occasion}</h3><p>{event.note}</p><p>{date(event)}<br/>{event.alternate}</p>
            <strong>{event.venue}</strong><p>{event.address}</p>
            <a href={mapsUrl(event.maps) || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(event.venue + ' ' + event.address)} target="_blank" rel="noreferrer">{t('Directions', 'रास्ता', 'راستہ')}</a>
            <button type="button" disabled={!isFinite(+dateOf(event))} onClick={() => calendar(event, pair(c) + ' · ' + (event.name || occasion))}>{t('Add to calendar', 'कैलेंडर में जोड़ें', 'کیلنڈر میں شامل کریں')}</button>
          </div>)}
        </div></section>
        {c.countdown && <section className="royal-countdown">
          <button type="button" className={'royal-scroll ' + (unlocked ? 'unrolled' : '')} onClick={() => setUnlocked(true)} aria-expanded={unlocked}>
            {!unlocked ? <span>{t('Tap to reveal countdown', 'समय देखने के लिए छुएँ', 'وقت دیکھنے کے لیے چھوئیں')}</span> :
              <span><small>{t('Counting down', 'शेष समय', 'باقی وقت')}</small>
                {now > 0 && seconds > 0 ? <span className="royal-digits" dir="ltr">{[86400,3600,60,1].map((unit,i)=><span key={unit}><b>{String(Math.floor(seconds/unit)%[Infinity,24,60,60][i]).padStart(2,'0')}</b><small>{[t('Days','दिन','دن'),t('Hours','घंटे','گھنٹے'),t('Minutes','मिनट','منٹ'),t('Seconds','सेकंड','سیکنڈ')][i]}</small></span>)}</span> : <span>{t('The celebration has arrived', 'उत्सव का दिन आ गया', 'تقریب کا دن آ گیا')}</span>}
              </span>}
          </button>
        </section>}
        {c.verse && <section className="royal-verse"><i>{c.source === 'Custom' ? c.customVerse : verses[c.source as keyof typeof verses]?.[index]}</i>{c.source !== 'Custom' && c.source && <p>{c.source}</p>}</section>}
        <section className="royal-section royal-closing"><div className="royal-content">
          <p>{t('We would be honoured by your gracious presence on this happy occasion', 'इस शुभ अवसर पर आपकी उपस्थिति हमारे लिए सम्मान की बात होगी', 'اس خوشی کے موقع پر آپ کی تشریف آوری ہمارے لیے باعثِ اعزاز ہوگی')}</p>
          <h3>{pair(c)}</h3><p>{t('May this new bond blossom into a lifetime of love and happiness', 'यह नया रिश्ता जीवन भर प्यार और खुशियों से महकता रहे।', 'دعا ہے کہ یہ نیا رشتہ عمر بھر محبت اور خوشیوں سے مہکتا رہے۔')}</p>
          <small>{t('With love and blessings', 'स्नेह और आशीर्वाद सहित', 'محبت اور دعاؤں کے ساتھ')}</small>
        </div></section>
      </div>
      <div className="royal-doors" aria-hidden="true"><div className="royal-door left"/><div className="royal-door right"/></div>
      {!open && <button type="button" className="royal-open" onClick={start}><span>{t('Tap to open', 'खोलने के लिए छुएँ', 'کھولنے کے لیے چھوئیں')}</span></button>}
      <div className="card-tools"><label><Globe2/>{languages[lang]}⌄<select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value as Lang)}>{Object.entries(languages).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        {open && published && <button aria-label="Replay" onClick={()=>{setUnlocked(false);setOpen(false);scroll.current?.scrollTo({top:0,behavior:'instant'})}}><RotateCcw/></button>}
      </div>
    </div>
  }
  return (
    <div
      lang={lang}
      dir={lang === 'ur' ? 'rtl' : 'ltr'}
      data-theme={c.theme} data-design={c.design}
      className={'invitation ' + (open ? 'is-open' : '')}
      style={
        {
          '--sheet': navy ? '#061a34' : paper,
          '--letter': navy ? '#fff1d0' : ink,
          '--trim': gold,
          '--doors': 'url(' + (navy ? '/ornaments/' + c.design + '.jpg' : c.design === 'gulbahar' || c.design === 'lavender' ? '/ornaments/gulbahar.jpg' : cover.src) + ')',
        } as React.CSSProperties
      }
    >
      <div className="letter" ref={scroll} inert={!open}>
        <Arch kind="intro">
          {(!c.verse || c.source === 'Quran 30:21') && <Inscription/>}
          {name && (
            <p>
              {t('Especially for', 'सप्रेम आमंत्रण', 'دعوتِ خاص')}
              <br />
              <strong>{name}</strong>
            </p>
          )}
          {line && !(c.faith === 'Islamic' && !c.opening.trim()) && <p>{line}</p>}
          <small>
            {t('Together with their families', 'अपने परिवारों के साथ', 'اپنے اہل خانہ کے ساتھ')}
          </small>
          <h2>{c.first}</h2>
          {c.families && c.familyA && <p>{c.familyA}</p>}
          <em>&</em>
          <h2>{c.second}</h2>
          {c.families && c.familyB && <p>{c.familyB}</p>}
          <p>{t('You are warmly invited to our', 'आप सादर आमंत्रित हैं', 'آپ کو دل سے دعوت ہے')}</p>
          <h3>{occasion}</h3>
        </Arch>
        <section className={'date-panel' + (unlocked ? ' revealed' : '')}>
          <Floral />
          <small>{t('Save the date','तारीख याद रखें','تاریخ یاد رکھیں')}</small>
          <h3>{unlocked ? t('The date','तारीख','تاریخ') : t('Scratch to Reveal','खुरचकर देखें','کھرچ کر دیکھیں')}</h3>
          <div className="scratch">
            <div aria-hidden={!unlocked} className="date-value">{date(first)}<br/>{first.alternate}</div>
            {!unlocked && open && <Reveal label={t('Scratch 40% to reveal the date','तारीख देखने के लिए 40% खुरचें','تاریخ دیکھنے کے لیے ۴۰٪ کھرچیں')} unlock={() => setUnlocked(true)} />}
          </div>
          {unlocked ? <DateConfetti/> : <>
            <small>{t('Scratch the panel with your finger','उंगली से पैनल खुरचें','انگلی سے پینل کھرچیں')}</small>
            <button type="button" onClick={() => setUnlocked(true)}>{t('Reveal it for me','तारीख दिखाएँ','تاریخ دکھائیں')}</button>
          </>}
          <div role="status" className="sr-only">{unlocked ? date(first) : ''}</div>
        </section>
        {unlocked && (
          <>
            {c.countdown && seconds > 0 && now > 0 && (
              <Arch kind="countdown">
                <small>{t('Counting down', 'शेष समय', 'باقی وقت')}</small>
                <div className="digits" dir="ltr">
                  {[86400, 3600, 60, 1].map((unit, i) => (
                    <div key={unit}>
                      <b>{String(Math.floor(seconds/unit) % [Infinity,24,60,60][i]).padStart(2,'0')}</b>
                      <span>{[t('Days','दिन','دن'),t('Hours','घंटे','گھنٹے'),t('Minutes','मिनट','منٹ'),t('Seconds','सेकंड','سیکنڈ')][i]}</span>
                    </div>
                  ))}
                </div>
              </Arch>
            )}
            {c.verse && (
              <Arch kind="verse">
                {c.source === 'Quran 30:21' ? <Floral verse/> : <Inscription/>}
                <i>
                  {c.source === 'Custom' ? c.customVerse : verses[c.source as keyof typeof verses]?.[index]}
                </i>
                {c.source !== 'Custom' && c.source && (
                  <p>
                    {c.source === 'Quran 30:21' ? t('Surah Ar-Rum, 30:21','सूरह अर-रूम, 30:21','سورۃ الروم، ۳۰:۲۱') :
                      <>{t('Inspired by', 'प्रेरणा', 'ماخوذ از')} <bdi>{c.source}</bdi></>}
                  </p>
                )}
              </Arch>
            )}
            {eventList.map((e, i) => (
              <Arch kind="event" key={i}>
                <h3>{e.name || occasion}</h3>
                <i>{e.note}</i>
                <p>
                  {date(e)}
                  <br />
                  {e.alternate}
                </p>
                <strong>{e.venue}</strong>
                <p>{e.address}</p>
                <a
                  href={
                    mapsUrl(e.maps)
                      ? mapsUrl(e.maps)!
                      : 'https://www.google.com/maps/search/?api=1&query=' +
                        encodeURIComponent(e.venue + ' ' + e.address)
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <MapPin />
                  {t('Directions', 'रास्ता', 'راستہ')}
                </a>
                <button
                  disabled={!isFinite(+dateOf(e))}
                  onClick={() => calendar(e, pair(c) + ' · ' + (e.name || occasion))}
                >
                  <CalendarPlus />
                  {t('Add to calendar', 'कैलेंडर में जोड़ें', 'کیلنڈر میں شامل کریں')}
                </button>
              </Arch>
            ))}
            <Arch kind="closing">
              <p>{t(
                'We would be honoured by your gracious presence on this happy occasion',
                'इस खुशी के अवसर पर आपकी उपस्थिति हमारे लिए सम्मान की बात होगी।',
                'خوشی کے اس موقع پر آپ کی تشریف آوری ہمارے لیے باعثِ اعزاز ہوگی۔',
              )}</p>
              <h3><bdi>{pair({
                ...c,
                first: c.first.trim() || t('Groom', 'दूल्हा', 'دولہا'),
                second: c.second.trim() || t('Bride', 'दुल्हन', 'دلہن'),
              })}</bdi></h3>
              <p>{t(
                'May this new bond blossom into a lifetime of love and happiness',
                'यह नया रिश्ता जीवन भर प्यार और खुशियों से महकता रहे।',
                'دعا ہے کہ یہ نیا رشتہ عمر بھر محبت اور خوشیوں سے مہکتا رہے۔',
              )}</p>
              <small>{t('With love and blessings', 'स्नेह और आशीर्वाद सहित', 'محبت اور دعاؤں کے ساتھ')}</small>
            </Arch>
          </>
        )}
      </div>
      {curtain && <video ref={film} className={'curtain-opening' + (open && !revealed ? ' playing' : '')} muted playsInline preload="auto" aria-hidden="true" poster="/ornaments/curtain.jpg" src="/ornaments/curtain.mp4" onEnded={revealStage} />}
      {!curtain && !navy && <div className="door-scene" aria-hidden>
        <div className="arch-window">
          <div className="panel left" />
          <div className="panel right" />
        </div>
        <div className="surround" />
        <div className="shade" />
      </div>}
      {navy && <div className={'navy-opening' + (c.design === 'navy-stage' ? ' navy-curtains' : '')} aria-hidden="true">
        <div className="navy-opening-panel left" />
        <div className="navy-opening-panel right" />
      </div>}
      {!open && (
        <button className="knock" onClick={start}>
          {name && <strong>{name}</strong>}
          <span>
            <KeyRound size={22} strokeWidth={1.5} />
          </span>
          <b>{t('Tap to open', 'खोलने के लिए छुएँ', 'کھولنے کے لیے چھوئیں')}</b>
        </button>
      )}
      {open && !curtain && (
        <div className="petals" aria-hidden>
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              style={{ left: ((i * 37) % 100) + '%', animationDelay: ((i * 7) % 17) / 10 + 's' }}
            />
          ))}
        </div>
      )}
      <div className="card-tools">
        <label>
          <Globe2 />
          {languages[lang]}⌄
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {Object.entries(languages).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {open && published && (
          <>
            {c.track !== 13 && (
              <button aria-label="Music" onClick={music.toggle}>
                {music.playing ? <Volume2 /> : <VolumeX />}
              </button>
            )}
            <button
              aria-label="Replay"
              onClick={() => {
                setRevealed(false)
                setUnlocked(false)
                setOpen(false)
                scroll.current?.scrollTo({ top: 0, behavior: 'instant' })
              }}
            >
              <RotateCcw />
            </button>
          </>
        )}
      </div>
    </div>
  )
}

