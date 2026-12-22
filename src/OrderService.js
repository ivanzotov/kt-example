import {CartLock} from './CartLock.js'

/** Turns a cart into a paid order, exactly once. */
export class OrderService {
  constructor({carts, orders, stock, stripe, lock = new CartLock()}) {
    Object.assign(this, {carts, orders, stock, stripe, lock})
  }

  async pay(cartId, card) {
    return this.lock.hold(cartId, async () => {
      const paid = this.orders.findByCart(cartId)
      if (paid) return paid

      const cart = this.carts.find(cartId)
      this.stock.setAside(cart.book.title, cartId)
      const payment = await this.stripe.charge(card, cart.total)
      return this.orders.save(cart, payment)
    })
  }
}
