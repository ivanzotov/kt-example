/** Lets the requests of one cart in one after another. Other carts do not wait. */
export class CartLock {
  constructor() {
    this.last = new Map()
  }

  async hold(cartId, work) {
    const before = this.last.get(cartId) ?? Promise.resolve()
    const mine = before.then(work, work)
    this.last.set(cartId, mine)
    try {
      return await mine
    } finally {
      if (this.last.get(cartId) === mine) this.last.delete(cartId)
    }
  }
}
