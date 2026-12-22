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
test('a refused card', async () => assert.equal((await shop(async () => ({status: 402})).pay()).status, 402))
test('no copies left', async () => assert.equal((await shop(paid, 0).pay()).status, 410))
test('Stripe does not answer', async () => assert.equal((await shop(async () => { throw new Error('timeout') }).pay()).status, 503))
