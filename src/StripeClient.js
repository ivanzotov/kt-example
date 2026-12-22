export const WAIT_SECONDS = 10

export class CardRefused extends Error {}
export class StripeSilent extends Error {}

/** The only place that knows how to talk to Stripe. */
export class StripeClient {
  constructor(http) {
    this.http = http
  }

  async charge(card, total) {
    const answer = await this.http.post('/v1/charges', {card, amount: total}, WAIT_SECONDS).catch(() => null)
    if (!answer) throw new StripeSilent()
    if (answer.status === 402) throw new CardRefused()
    return answer.id
  }
}
