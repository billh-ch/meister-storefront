import './helpers/typescript-imports.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const { translateOption, translateOptionList, optionGreek } = await import('../lib/i18n/options.ts')
const { formatVariationLabel } = await import('../lib/cart/variation-label.ts')
const { orderTotals } = await import('../lib/email/order.ts')

const catalog = JSON.parse(readFileSync(new URL('./fixtures/catalog-options.json', import.meta.url), 'utf8'))

/** Values that read the same in Greek: sizes, lengths, thicknesses, model names, stiffness codes, S/M/L words. */
const SAME_IN_GREEK = [
  /^\d+(?:[.,]\d+)?(?:mm|cm)$/, /^\d{2}-\d{2}$/,
  /^(?:S|M|L|XL|XXL|MS|MH|H)$/, /^(?:S|M|L|XL|XXL) - \d+$/, /^(?:ML|LL) - \d+Long$/,
  /^(?:Small|Medium|Large|XLarge|XXLarge)$/,
  /^(?:C4|KM DIve|KM Dive|Mares|Pathos) /,
]
const sameInGreek = value => SAME_IN_GREEK.some(pattern => pattern.test(value))

test('every catalog option name has Greek', () => {
  const missing = catalog.options.map(option => option.name).filter(name => translateOption('el', name) === name)
  assert.deepEqual(missing, [])
})

test('every catalog option value that needs Greek has it (add new words to lib/i18n/options.ts)', () => {
  const missing = catalog.options.flatMap(option => option.values).filter(value => !sameInGreek(value) && translateOption('el', value) === value)
  assert.deepEqual([...new Set(missing)], [])
})

test('English, unknown values and codes are returned unchanged', () => {
  assert.equal(translateOption('en', 'Black'), 'Black')
  assert.equal(translateOption('el', 'Black'), 'Μαύρο')
  assert.equal(translateOption('el', 'C4 400 42-43'), 'C4 400 42-43')
  assert.equal(translateOption('el', 'MS'), 'MS')
  assert.equal(translateOption('el', 'Something new'), 'Something new')
  assert.equal(translateOptionList('el', 'Black · Gold · 5mm'), 'Μαύρο · Χρυσό · 5mm')
  assert.ok(Object.values(optionGreek).every(text => text.trim() === text && text.length > 0))
})

test('cart and checkout labels translate names and values, but only for display', () => {
  const attributes = { 'Skin Color': 'Teal', Stiffness: 'MS', 'Foot Pocket': 'No foot pocket' }
  assert.equal(formatVariationLabel(attributes), 'Skin Color: Teal · Stiffness: MS · Foot Pocket: No foot pocket')
  assert.equal(
    formatVariationLabel(attributes, ' · ', n => translateOption('el', n), v => translateOption('el', v)),
    'Χρώμα επιφάνειας: Πετρόλ · Σκληρότητα: MS · Πέδιλο: Χωρίς πέδιλο',
  )
  assert.deepEqual(attributes, { 'Skin Color': 'Teal', Stiffness: 'MS', 'Foot Pocket': 'No foot pocket' }, 'the selection itself is untouched')
})

test('Greek customer emails show Greek options; the shop alert stays English', () => {
  const order = { id: 1, line_items: [{ name: 'Wetsuit', quantity: 1, subtotal: '300', subtotal_tax: '72', meta_data: [
    { key: 'pa_size', value: 'made-to-measure', display_key: 'Size', display_value: 'Made to measure' },
    { key: 'pa_thickness', value: '5mm', display_key: 'Thickness', display_value: '5mm' },
    { key: '_hidden', value: 'x' },
  ] }] }
  assert.deepEqual(orderTotals(order, 'el').lines[0].options, ['Μέγεθος: Επί μέτρω', 'Πάχος: 5mm'])
  assert.deepEqual(orderTotals(order).lines[0].options, ['Size: Made to measure', 'Thickness: 5mm'])
})
