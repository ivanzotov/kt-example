const money = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'})

/** What the buyer sees after the payment. */
export function showOrder(place, {order, paid, total, book}) {
  place.innerHTML = `<section class="order">
    <header><h1>Order ${order}</h1>${paid ? '<span class="paid">Paid</span>' : ''}</header>
    <div class="book"><i></i><p><b>${book.title}</b><br>${book.author}</p></div>
    <footer>Total <b>${money.format(total)}</b></footer>
    <button>Continue shopping</button>
  </section>`
}
