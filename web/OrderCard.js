/** What the buyer sees after the payment. */
export function showOrder(place, {order}) {
  place.innerHTML = `<section class="order">
    <h1>Thank you!</h1>
    <p>Your order number is ${order}</p>
    <button>Close</button>
  </section>`
}
