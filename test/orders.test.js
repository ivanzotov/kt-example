import assert from 'node:assert/strict'
import test from 'node:test'
import {carts, orders} from '../src/memory.js'
import {OrderService} from '../src/OrderService.js'
import {routes} from '../src/routes.js'
import {Stock} from '../src/Stock.js'
import {StripeClient} from '../src/StripeClient.js'

const book = {title: 'Night Train', author: 'Ida Holm'}
const paid = async () => ({id: 'ch_1'})

function shop(post, copies = 1) {
  const table = orders(), stock = new Stock([[book.title, copies]])
  const service = new OrderService({carts: carts([{id: 77, book, total: 18.5}]), orders: table, stock, stripe: new StripeClient({post})})
  return {service, stock, orders: table.all, pay: () => routes(service)['POST /orders']({cart: 77, card: 'card'})}
}

test('a paid order', async () => assert.equal((await shop(paid).pay()).body.order, 2071))
test('two clicks charge the card once', async () => {
  let charged = 0
  const {pay, orders} = shop(async () => { charged++; return {id: 'ch_1'} })
  const [first, second] = await Promise.all([pay(), pay()])
  assert.equal(charged, 1)
  assert.equal(orders.length, 1)
  assert.deepEqual(first, second)
})
test('a sold-out book is never charged', async () => {
  let charged = 0
  assert.equal((await shop(async () => { charged++ }, 0).pay()).status, 410)
  assert.equal(charged, 0)
})
test('the book waits for a second attempt', async () => {
  let silent = true
  const {pay, stock} = shop(async () => { if (silent) throw new Error('timeout'); return {id: 'ch_2'} })
  assert.equal((await pay()).status, 503)
  assert.ok(stock.held.has(77))
  silent = false
  assert.equal((await pay()).status, 201)
})
test('a refused card', async () => assert.equal((await shop(async () => ({status: 402})).pay()).status, 402))
test('Stripe does not answer', async () => assert.equal((await shop(async () => { throw new Error('timeout') }).pay()).status, 503))
