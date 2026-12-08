import './helpers/typescript-imports.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
const { blocksBoxNow, boxNowBlockingItems, applyBoxNowRestriction, isMethodSelectable, withUnavailableBoxNow } = await import('../lib/checkout/box-now-restriction.ts')
const { mapProductDetail } = await import('../lib/woocommerce/mappers/map-product-detail.ts')

test('the no-box-now shipping class blocks BOX NOW; a variation follows its parent unless it has its own class', () => {
  assert.equal(blocksBoxNow('no-box-now'), true)
  assert.equal(blocksBoxNow(''), false)
  assert.equal(blocksBoxNow(undefined), false)
  assert.equal(blocksBoxNow('no-box-now', ''), true, '"Same as parent" inherits')
  assert.equal(blocksBoxNow('', 'no-box-now'), true)
  assert.equal(blocksBoxNow('no-box-now', 'small-parcel'), false, 'a variation with its own class overrides the parent')
  assert.equal(blocksBoxNow('bulky'), false, 'other shipping classes do not affect BOX NOW')
})

test('only BOX NOW is marked, with every blocking item named once', () => {
  const lines = [{ name: 'Long fins', noBoxNow: true }, { name: 'Mask' }, { name: 'Long fins', noBoxNow: true }, { name: 'Speargun', noBoxNow: true }]
  assert.deepEqual(boxNowBlockingItems(lines), ['Long fins', 'Speargun'])
  const methods = [
    { id: 'flat_rate:1', wcMethodId: 'flat_rate' },
    { id: 'box_now_delivery', wcMethodId: 'box_now_delivery' },
    { id: 'local_pickup:2', wcMethodId: 'local_pickup' },
  ]
  const marked = applyBoxNowRestriction(methods, boxNowBlockingItems(lines))
  assert.deepEqual(marked.map(isMethodSelectable), [true, false, true])
  assert.deepEqual(marked[1].blockedBy, ['Long fins', 'Speargun'])
  assert.deepEqual(applyBoxNowRestriction(methods, boxNowBlockingItems([{ name: 'Mask' }])), methods, 'a cart that fits leaves BOX NOW available')
})

test('the WooCommerce shipping class reaches the product and its variations', () => {
  const wc = { id: 9, slug: 'long-fins', name: 'Long fins', price: '100', regular_price: '100', sale_price: '', on_sale: false, price_html: '',
    stock_status: 'instock', stock_quantity: null, images: [], categories: [], attributes: [], type: 'variable', status: 'publish',
    description: '', short_description: '', sku: '', weight: '', dimensions: { length: '', width: '', height: '' }, shipping_class: 'no-box-now' }
  const variation = (id, shipping_class) => ({ id, price: '100', regular_price: '100', sale_price: '', on_sale: false, stock_status: 'instock', attributes: [], shipping_class })
  const detail = mapProductDetail(wc, [variation(1, ''), variation(2, 'small-parcel')])
  assert.equal(detail.noBoxNow, true)
  assert.deepEqual(detail.variants.map(v => v.noBoxNow), [true, false])
  assert.equal(mapProductDetail({ ...wc, shipping_class: '' }, []).noBoxNow, false)
})

test('boxed dimensions too large for the biggest locker rule out BOX NOW; unknown sizes do not', async () => {
  const { blocksBoxNow, exceedsBoxNowLocker } = await import('../lib/checkout/box-now-restriction.ts')
  assert.equal(exceedsBoxNowLocker({ length: '90', width: '25', height: '12' }), true, 'long fins')
  assert.equal(exceedsBoxNowLocker({ length: '40', width: '30', height: '8' }), false, 'wetsuit box')
  assert.equal(exceedsBoxNowLocker({ length: '60', width: '45', height: '36' }), false, 'exactly the large locker')
  assert.equal(exceedsBoxNowLocker({ length: '50', width: '50', height: '40' }), true, 'too tall on every side')
  assert.equal(exceedsBoxNowLocker({ length: '90', width: '', height: '12' }), false, 'incomplete: plugin books Large')
  assert.equal(blocksBoxNow('', '', { length: '90', width: '25', height: '12' }), true)
  assert.equal(blocksBoxNow('no-box-now', '', { length: '10', width: '10', height: '10' }), true, 'class override still wins')
  assert.equal(blocksBoxNow('', '', null), false)
})

test('product and variation BOX NOW flags follow boxed dimensions (variation falls back to the parent)', () => {
  const wc = { id: 9, name: 'Fins', slug: 'fins', permalink: '', price: '100', regular_price: '100', sale_price: '', on_sale: false, type: 'variable',
    stock_status: 'instock', categories: [], images: [], attributes: [], variations: [10, 11], related_ids: [], price_html: '',
    description: '', short_description: '', sku: '', weight: '', dimensions: { length: '95', width: '25', height: '12' }, shipping_class: '' }
  const variation = (id, dimensions) => ({ id, price: '100', regular_price: '100', sale_price: '', on_sale: false, stock_status: 'instock', attributes: [], shipping_class: '', dimensions })
  const detail = mapProductDetail(wc, [variation(10, { length: '', width: '', height: '' }), variation(11, { length: '40', width: '30', height: '5' })])
  assert.equal(detail.noBoxNow, true, 'parent box too long')
  assert.deepEqual(detail.variants.map(v => v.noBoxNow), [true, false], 'own dimensions win; empty ones inherit')
})

test('BOX NOW left out by WooCommerce is shown disabled in Greece when items block it', () => {
  const courier = { id: 'c', wcMethodId: 'meister_courier' }
  const standIn = () => ({ id: 'meister:box-now-unavailable', wcMethodId: 'box_now_delivery' })
  const shown = withUnavailableBoxNow([courier], ['Long fins'], 'GR', standIn)
  assert.equal(shown.length, 2)
  assert.deepEqual(shown[1].blockedBy, ['Long fins'])
  assert.equal(isMethodSelectable(shown[1]), false)
  assert.deepEqual(withUnavailableBoxNow([courier], ['Long fins'], 'CY', standIn), [courier], 'BOX NOW only serves Greece')
  assert.deepEqual(withUnavailableBoxNow([courier], [], 'GR', standIn), [courier], 'nothing blocks it: WooCommerce decides')
  const quoted = applyBoxNowRestriction([courier, { id: 'b', wcMethodId: 'box_now_delivery' }], ['Long fins'])
  assert.equal(withUnavailableBoxNow(quoted, ['Long fins'], 'GR', standIn).length, 2, 'a quoted BOX NOW rate is not duplicated')
})
