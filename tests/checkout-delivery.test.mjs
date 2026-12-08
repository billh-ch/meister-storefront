import './helpers/typescript-imports.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
const { deliveryKind } = await import('../lib/checkout/delivery-kind.ts')
const { buildOrderConfirmation } = await import('../lib/email/templates/customer.ts')

test('each delivery method asks only for what it needs', () => {
  assert.equal(deliveryKind('GR', { isPickup: false, wcMethodId: 'flat_rate' }), 'address')
  assert.equal(deliveryKind('GR', { isPickup: true, wcMethodId: 'local_pickup' }), 'pickup')
  assert.equal(deliveryKind('GR', { isPickup: false, wcMethodId: 'box_now_delivery' }), 'locker')
  assert.equal(deliveryKind('CY', { isPickup: false, wcMethodId: 'box_now_delivery' }), 'address', 'BOX NOW lockers exist only in Greece')
  assert.equal(deliveryKind('GR', undefined), 'address', 'no method yet: show the address form')
})

test('pickup emails show the store address and opening hours in the customer language', () => {
  const order = { id: 7, number: '7', billing: { first_name: 'Maria', email: 'm@example.com' }, shipping: { first_name: 'Maria' },
    shipping_lines: [{ method_id: 'local_pickup', method_title: 'Store pickup' }], line_items: [], meta_data: [] }
  const en = buildOrderConfirmation(order, 'en')
  assert.match(en.text, /Leoforos Athinon 387, 12243 Egaleo/)
  assert.match(en.text, /Tue, Thu & Fri: 10:00–20:30/)
  const el = buildOrderConfirmation(order, 'el')
  assert.match(el.text, /Λεωφ\. Αθηνών 387, 122 43 Αιγάλεω/)
  assert.match(el.text, /Κυριακή: κλειστά/)
})
