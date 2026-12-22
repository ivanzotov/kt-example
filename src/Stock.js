export class BookIsGone extends Error {}

/** Knows how many copies of a book are left. */
export class Stock {
  constructor(copies) {
    this.copies = new Map(copies)
  }

  take(title) {
    const left = this.copies.get(title) ?? 0
    if (!left) throw new BookIsGone()
    this.copies.set(title, left - 1)
  }
}
