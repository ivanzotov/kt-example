/** The carts and orders of the shop. A real shop would keep them in a database. */
export const carts = (list) => ({find: (id) => list.find((cart) => cart.id === id)})

export const orders = (first = 2071) => {
  const all = []
  return {
    all,
    findByCart: (id) => all.find((order) => order.cart === id),
    save(cart, payment) {
      const order = {id: first + all.length, cart: cart.id, book: cart.book, total: cart.total, payment}
      all.push(order)
      return order
    },
  }
}
