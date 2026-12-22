import { test } from 'node:test'
import assert from 'node:assert/strict'
import { blankGuest, dateOf, guestUrl, readCard, sample, slug, title, guestPhone, whatsappNumber } from '../app/model.ts'

test('automatic title uses available first names until a custom title is supplied', () => {
  const card = { ...sample(), first: 'Aarav Mehra', second: '', occasion: 'Wedding' }
  assert.equal(title(card), 'Aarav – Wedding')
  card.second = 'Aisha Khan'
  assert.equal(title(card), 'Aarav & Aisha – Wedding')
  assert.equal(title({ ...card, title: 'Our day' }), 'Our day')
  assert.equal(title({ ...card, title: ' ', occasion: 'Nikah' }), 'Aarav & Aisha – Nikah')
})

test('guest numbers default to India once and preserve international prefixes', () => {
  assert.equal(guestPhone('98765 43210'), '+91 98765 43210')
  assert.equal(whatsappNumber(guestPhone('98765 43210')), '919876543210')
  assert.equal(whatsappNumber('+44 7700 900123'), '447700900123')
  assert.equal(whatsappNumber('+1 202 555 0123'), '12025550123')
  assert.equal(whatsappNumber(''), '')
  assert.equal(whatsappNumber('invalid'), '')
})

test('the default invitation has a future date and a usable link', () => {
  const card = readCard(sample())
  assert.ok(dateOf(card.events[0]) > new Date())
  assert.equal(slug(card), 'aarav-aisha-engagement')
  assert.equal(slug({ ...card, slug: 'our-day', first: 'Another name' }), 'our-day')
})

test('event dates use India time and publishing rejects past dates', () => {
  const card = sample()
  card.events[0].when = '2000-01-01T06:00'
  assert.equal(dateOf(card.events[0]).toISOString(), '2000-01-01T00:30:00.000Z')
  assert.throws(() => readCard(card), /future date/)
})

test('invalid links and incomplete sections are rejected', () => {
  assert.throws(() => readCard({ ...sample(), slug: '../example' }))
  assert.throws(() => readCard({ ...sample(), events: [] }))
  assert.throws(() => readCard({ ...sample(), verse: true, source: 'Custom' }))
})

test('only enabled sections reach the public card', () => {
  const draft = {
    ...sample(),
    familyA: 'Family A',
    families: false,
    customVerse: 'Private words',
    guests: [{ name: 'Private guest' }],
  }
  const card = readCard(draft)
  assert.equal(card.familyA, '')
  assert.equal(card.customVerse, '')
  assert.ok(!('guests' in card))
  assert.equal(draft.familyA, 'Family A')
})

test('guest links contain the individual greeting in the fragment and omit the phone number', () => {
  const guest = { ...blankGuest, id: 'one', name: 'نور', lang: 'ur', phone: '1234567890' }
  const url = new URL(guestUrl('https://example.org/i/our-day', guest))
  assert.equal(url.search, '')
  assert.ok(!url.href.includes(guest.phone))
  const params = new URLSearchParams(url.hash.slice(1))
  assert.equal(params.get('name'), 'نور & family')
  assert.equal(params.get('lang'), 'ur')
})
