import './helpers/typescript-imports.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
const { legalPages, legalPairs } = await import('../lib/legal/pages.ts')
const { informationPages, pageMarkdown } = await import('../lib/agents/content.ts')
const { translate } = await import('../lib/i18n/index.ts')
const { shippingReturnsCopy, homepageFaqs } = await import('../lib/mock-data.ts')

test('every legal sentence has its own Greek translation, served by the dictionary', () => {
  const pairs = legalPairs()
  assert.ok(Object.keys(pairs).length > 100)
  for (const [en, el] of Object.entries(pairs)) {
    assert.ok(el.trim(), `missing Greek: ${en}`)
    assert.notEqual(el, en, `untranslated: ${en}`)
    assert.equal(translate('el', en), el, `dictionary does not serve: ${en}`)
  }
})

test('legal pages are published as customer information pages with Markdown', () => {
  for (const path of ['/shipping', '/returns', '/terms', '/privacy']) {
    assert.equal(informationPages[path].audience, 'customer', path)
    assert.match(pageMarkdown(informationPages[path]), /^# /)
  }
  assert.match(pageMarkdown(informationPages['/shipping']), /\| Greece \| €3 up to 4 kg, plus €1\.50/)
})

test('seller identity (name, ΑΦΜ, ΓΕΜΗ, ΔΟΥ, address) is on Terms and Privacy in both languages', () => {
  for (const path of ['/terms', '/privacy']) {
    const text = JSON.stringify(legalPages[path])
    for (const value of ['MEISTER DIVING Ε.Ε.', '802717727', '181485501000', 'ΚΕΦΟΔΕ Αττικής', '12243']) assert.ok(text.split(value).length >= 3, `${path}: ${value} in EN and EL`)
  }
})

test('returns policy states the mandatory withdrawal information and the model form', () => {
  const returns = pageMarkdown(informationPages['/returns'])
  for (const pattern of [/14 days/, /direct cost of returning/, /within 14 days of the day you told us/, /hold the refund until/, /loss in value/, /made-to-measure/i, /2 years/, /presumed/, /Model withdrawal form/, /Delete as appropriate/])
    assert.match(returns, pattern)
  assert.equal(legalPages['/returns'].sections.at(-1).id, 'withdrawal-form')
})

test('no customer copy makes returns conditional on unused items or original packaging', () => {
  const copy = [...shippingReturnsCopy.map(s => s.body), ...homepageFaqs.map(f => f.a), JSON.stringify(legalPages)].join(' ')
  assert.doesNotMatch(copy, /unused item|in its original packaging\./i)
  assert.doesNotMatch(copy, /ec\.europa\.eu\/consumers\/odr/i, 'the EU ODR platform closed in 2025')
  assert.doesNotMatch(copy, /cash on delivery fee|bank transfer fee/i)
})
