export class BookIsGone extends Error {}

/** Knows how many copies of a book are left, and which cart holds one. */
export class Stock {
  constructor(copies) {
    this.copies = new Map(copies)
    this.held = new Map()
  }

  /** A cart that already holds its copy keeps it, so a second attempt never takes another one. */
  setAside(title, cartId) {
    if (this.held.has(cartId)) return
    const left = this.copies.get(title) ?? 0
    if (!left) throw new BookIsGone()
    this.copies.set(title, left - 1)
    this.held.set(cartId, title)
  }
}
