import './helpers/typescript-imports.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
const { blocksBoxNow, boxNowBlockingItems, applyBoxNowRestriction, isMethodSelectable } = await import('../lib/checkout/box-now-restriction.ts')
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
