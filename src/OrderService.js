/** Turns a cart into a paid order. */
export class OrderService {
  constructor({carts, orders, stock, stripe}) {
    Object.assign(this, {carts, orders, stock, stripe})
  }

  async pay(cartId, card) {
    const cart = this.carts.find(cartId)
    const payment = await this.stripe.charge(card, cart.total)
    this.stock.take(cart.book.title)
    return this.orders.save(cart, payment)
  }
}
