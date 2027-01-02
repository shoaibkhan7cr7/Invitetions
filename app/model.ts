export const themes = {
  Ivory: ['#f8f0e0', '#2b1e14', '#9c6b24'],
  Gulaab: ['#ebcfc8', '#2a0a14', '#764d0b'],
  Gulnaar: ['#2a0a14', '#fff8ea', '#f6d592'],
  Zumurrud: ['#08221b', '#fff8ea', '#f6d592'],
  Neelam: ['#0a1226', '#fff8ea', '#f6d592'],
}
export const languages = { en: 'English', hi: 'हिन्दी', ur: 'اردو' }
export type Lang = keyof typeof languages
export const occasions = {
  Engagement: ['Engagement', 'सगाई', 'منگنی'],
  Wedding: ['Wedding', 'शादी', 'شادی'],
  Nikah: ['Nikah', 'निकाह', 'نکاح'],
  Reception: ['Reception', 'स्वागत समारोह', 'استقبالیہ'],
  Mehndi: ['Mehndi', 'मेहंदी', 'مہندی'],
  Sangeet: ['Sangeet', 'संगीत', 'سنگیت'],
}
export const wording = {
  Neutral: ['', '', ''],
  Islamic: [
    'In the name of Allah, the Most Gracious, the Most Merciful',
    'अल्लाह के नाम से, जो बड़ा मेहरबान और रहम वाला है',
    'بسم اللہ الرحمن الرحیم',
  ],
  Hindu: ['Shri Ganeshaya Namah', 'श्री गणेशाय नमः', 'شری گنیشائے نمہ'],
  Christian: ['With the grace of God', 'ईश्वर की कृपा से', 'خدا کے فضل سے'],
  Sikh: ['Ik Onkar', 'इक ओंकार', 'اک اونکار'],
}
export const verses = {
  'Quran 30:21': [
    'And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquility with them, and He has placed affection and mercy between you.',
    'और उसकी निशानियों में से एक यह है कि उसने तुम्हारे लिए तुम्हीं में से जीवनसाथी बनाए, ताकि तुम उनके पास सुकून पाओ, और उसने तुम्हारे बीच प्रेम और दया रखी।',
    'اور اس کی نشانیوں میں سے ہے کہ اس نے تمہارے لیے تم ہی میں سے جوڑے بنائے تاکہ تم ان کے پاس سکون پاؤ، اور تمہارے درمیان محبت اور رحمت رکھ دی۔',
  ],
  '1 Corinthians 13:4': [
    'Love is patient and kind.',
    'प्रेम धीरज रखने वाला और दयालु है।',
    'محبت صابر اور مہربان ہے۔',
  ],
  'Rigveda 10.191.2': [
    'Walk together, speak together, let your minds be one.',
    'साथ चलें, साथ बोलें, हमारे मन एक हों।',
    'ساتھ چلیں، ساتھ بولیں، ہمارے دل ایک ہوں۔',
  ],
}
export type Guest = {
  id: string
  name: string
  phone: string
  lang: Lang | 'auto'
  prefix: string
  suffix: string
}
export const blankGuest: Guest = {
  id: '',
  name: '',
  phone: '',
  lang: 'auto',
  prefix: '',
  suffix: '& family',
}
export const eventTemplate = {
  name: '',
  note: '',
  when: '',
  hours: 3,
  venue: '',
  address: '',
  maps: '',
  alternate: '',
}
export type Occasion = keyof typeof occasions
export const initial = {
  design: 'mehraab' as 'mehraab' | 'gulbahar' | 'lavender' | 'curtain' | 'royal' | 'navy-lantern' | 'navy-floral' | 'navy-stage',
  theme: 'Ivory' as keyof typeof themes,
  occasion: 'Engagement' as Occasion,
  faith: 'Neutral' as keyof typeof wording,
  opening: '',
  track: 0,
  first: 'Aarav Mehra',
  second: 'Aisha Khan',
  short: '',
  familyA: '',
  familyB: '',
  events: [{ ...eventTemplate, venue: 'The Rose Garden', address: 'Jaipur, Rajasthan' }],
  countdown: true,
  families: true,
  verse: false,
  source: '',
  customVerse: '',
  title: '',
  description: '',
  slug: '',
}
export type Card = typeof initial
export type EventInfo = typeof eventTemplate
export function sample() {
  const day = new Date()
  day.setDate(day.getDate() + 90)
  const date = day.toLocaleDateString('sv-SE') + 'T18:30'
  return { ...initial, events: [{ ...initial.events[0], when: date }] }
}
function firstNames(c: Card) {
  return [c.first, c.second].map(n => n.trim().split(/\s/)[0]).filter(Boolean).join(' & ')
}
export function pair(c: Card) {
  return c.short.trim() || firstNames(c)
}
export function title(c: Card) {
  return c.title.trim() || [firstNames(c), c.occasion].filter(Boolean).join(' – ')
}
export function guestPhone(value: string) {
  const phone = value.trim()
  const digits = phone.replace(/\D/g, '')
  return /^[\d\s().-]+$/.test(phone) && digits.length === 10 && !digits.startsWith('00')
    ? '+91 ' + phone
    : phone
}
export function whatsappNumber(value: string) {
  const phone = guestPhone(value)
  if (!/^\+?[\d\s().-]+$/.test(phone)) return ''
  const digits = phone.replace(/\D/g, '').replace(/^00/, '')
  return /^[1-9]\d{6,14}$/.test(digits) ? digits : ''
}
export function description(c: Card) {
  return (
    c.description.trim() ||
    'Please join us for the ' + c.occasion.toLowerCase() + ' of ' + c.first + ' and ' + c.second + '.'
  )
}
export function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 70)
    .replace(/^-|-$/g, '')
}
export function slug(c: Card) {
  return c.slug.trim() || slugify(pair(c) + ' ' + c.occasion)
}
export function guestName(g: Guest) {
  return [g.prefix, g.name, g.suffix]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' ')
}
export function guestUrl(base: string, g: Guest) {
  return base + '#' + new URLSearchParams({ name: guestName(g), lang: g.lang, id: g.id })
}
export const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export function dateOf(e: EventInfo) {
  return new Date(e.when + ':00+05:30')
}
export function mapsUrl(value: string): string | null {
  const raw = value.trim()
  if (!raw) return null
  const candidate = /^(?:maps\.app\.goo\.gl|goo\.gl|maps\.google\.[a-z.]+|(?:www\.)?google\.[a-z.]+)(?:[/?#]|$)/i.test(raw) ? 'https://' + raw : raw
  try {
    const url = new URL(candidate)
    return url.protocol === 'https:' && url.hostname && !url.username && !url.password ? url.href : null
  } catch { return null }
}
export function issue(c: Card, step: number) {
  if (step === 2 && (!c.first.trim() || !c.second.trim())) return 'Enter both names.'
  if (step === 3) {
    if (!c.events.length) return 'Add a function.'
    for (const [i, e] of c.events.entries()) {
      const label = 'Function ' + (i + 1) + ' — '
      if (!(dateOf(e).getTime() > Date.now())) return label + 'choose a future date and time in India.'
      if (!e.venue.trim()) return label + 'enter a venue.'
      if (!(e.hours > 0 && e.hours <= 168)) return label + 'enter a duration up to 168 hours.'
      if (e.maps.trim() && !mapsUrl(e.maps)) return label + 'check the optional Google Maps link or clear it.'
    }
  }
  if (
    step === 4 &&
    c.verse &&
    !(Object.hasOwn(verses, c.source) || (c.source === 'Custom' && c.customVerse.trim()))
  )
    return 'Choose a verse or enter your own.'
  if (step === 5 && (!validSlug.test(slug(c)) || slug(c).length > 70))
    return 'Use lowercase letters, numbers and single hyphens for your link.'
  return ''
}
export function readCard(input: unknown): Card {
  if (!input || typeof input !== 'object') throw Error('Invalid card')
  const raw = input as Record<string, unknown>
  function fields<T extends object>(example: T, data: Record<string, unknown>): T {
    const record = { ...example }
    for (const key of Object.keys(example) as (keyof T & string)[]) {
      const value = data[key]
      if (typeof value !== typeof example[key] || (typeof value === 'string' && value.length > 3000))
        throw Error('Invalid field')
      record[key] = value as T[typeof key]
    }
    return record
  }
  const c = fields(initial, {design:'mehraab', ...raw})
  if (
    !['mehraab', 'gulbahar', 'lavender', 'curtain', 'royal', 'navy-lantern', 'navy-floral', 'navy-stage'].includes(c.design) ||
    !Array.isArray(c.events) ||
    c.events.length > 50 ||
    !Object.hasOwn(themes, c.theme) ||
    !Object.hasOwn(occasions, c.occasion) ||
    !Object.hasOwn(wording, c.faith) ||
    !Number.isInteger(c.track) ||
    c.track < 0 ||
    c.track > 13
  )
    throw Error('Invalid settings')
  c.events = c.events.map((e) => fields(eventTemplate, e))
  for (let i = 1; i <= 5; i++) {
    const message = issue(c, i)
    if (message) throw Error(message)
  }
  // Hidden draft values must not travel to the guest's browser.
  if (!c.families) c.familyA = c.familyB = ''
  if (!c.verse) c.source = ''
  if (c.source !== 'Custom') c.customVerse = ''
  return c
}

