// The shop on http://localhost:4870. Stripe is replaced by an answer that is always "paid".
import fs from 'node:fs'
import http from 'node:http'
import {carts, orders} from './src/memory.js'
import {OrderService} from './src/OrderService.js'
import {routes} from './src/routes.js'
import {Stock} from './src/Stock.js'
import {StripeClient} from './src/StripeClient.js'

const book = {title: 'Night Train', author: 'Ida Holm'}
const service = new OrderService({
  carts: carts([{id: 77, book, total: 18.5}]),
  orders: orders(),
  stock: new Stock([['Night Train', 3]]),
  stripe: new StripeClient({post: async () => ({id: 'ch_1'})}),
})
const files = {'/': ['index.html', 'text/html'], '/OrderCard.js': ['OrderCard.js', 'text/javascript'], '/shop.css': ['shop.css', 'text/css']}

http.createServer(async (request, response) => {
  const route = routes(service)[`${request.method} ${request.url}`]
  if (route) {
    let body = ''
    for await (const part of request) body += part
    const answer = await route(JSON.parse(body))
    return response.writeHead(answer.status, {'content-type': 'application/json'}).end(JSON.stringify(answer.body))
  }
  const file = files[request.url]
  if (!file) return response.writeHead(404).end()
  response.writeHead(200, {'content-type': file[1]}).end(fs.readFileSync(new URL(`web/${file[0]}`, import.meta.url)))
}).listen(process.env.PORT ?? 4870, '127.0.0.1')
