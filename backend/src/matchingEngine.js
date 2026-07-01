import { randomUUID } from 'crypto';

/**
 * Order shape (internal)
 * {
 *   id, side, price, quantity, remaining, timestamp
 * }
 */

export class MatchingEngine {
  constructor() {
    this.buyOrders = []; 
    this.sellOrders = []; 
    this.trades = [];
  }

  submitLimitOrder({ side, price, quantity }) {
    const order = {
      id: randomUUID(),
      side,
      price,
      quantity,
      remaining: quantity,
      timestamp: new Date().toISOString()
    };

    const matches = [];

    if (side === 'BUY') {
      // match against lowest asks with price <= bid
      this.buyOrders = this.buyOrders; // no-op (clarity)
      this.#matchBuy(order, matches);
      if (order.remaining > 0) {
        this.buyOrders.push(order);
        this.#sortBooks();
      }
    } else {
      // match against highest bids with price >= ask
      this.#matchSell(order, matches);
      if (order.remaining > 0) {
        this.sellOrders.push(order);
        this.#sortBooks();
      }
    }

    const resultTrades = matches.map((t) => ({
      id: t.id,
      price: t.price,
      quantity: t.quantity,
      buyOrderId: t.buyOrderId,
      sellOrderId: t.sellOrderId,
      timestamp: t.timestamp
    }));

    return {
      acceptedOrderId: order.id,
      remainingQuantity: order.remaining,
      trades: resultTrades
    };
  }

  #matchBuy(buyOrder, matches) {
    // buyOrder.price >= sellOrder.price
    // choose best sell: lowest price first, then FIFO by timestamp (by sorting)
    this.#sortBooks();
    for (let i = 0; i < this.sellOrders.length && buyOrder.remaining > 0; ) {
      const sell = this.sellOrders[i];
      if (buyOrder.price < sell.price) break;

      const fill = Math.min(buyOrder.remaining, sell.remaining);
      if (fill > 0) {
        const tradePrice = sell.price; // maker price (simplification)
        matches.push({
          id: randomUUID(),
          price: tradePrice,
          quantity: fill,
          buyOrderId: buyOrder.id,
          sellOrderId: sell.id,
          timestamp: new Date().toISOString()
        });

        buyOrder.remaining -= fill;
        sell.remaining -= fill;

        this.trades.push(matches[matches.length - 1]);
        if (sell.remaining === 0) {
          this.sellOrders.splice(i, 1);
          continue;
        }

        i++;

      }
    }
  }

  #matchSell(sellOrder, matches) {
    this.#sortBooks();
    for (let i = 0; i < this.buyOrders.length && sellOrder.remaining > 0; ) {
      const buy = this.buyOrders[i];
      if (sellOrder.price > buy.price) break;

      const fill = Math.min(sellOrder.remaining, buy.remaining);
      if (fill > 0) {
        const tradePrice = buy.price; // maker price (simplification)
        matches.push({
          id: randomUUID(),
          price: tradePrice,
          quantity: fill,
          buyOrderId: buy.id,
          sellOrderId: sellOrder.id,
          timestamp: new Date().toISOString()
        });

        sellOrder.remaining -= fill;
        buy.remaining -= fill;

        if (buy.remaining === 0) {
          this.trades.push(matches[matches.length - 1]);
          this.buyOrders.splice(i, 1);
          continue;
        }

        this.trades.push(matches[matches.length - 1]);
        i++;
      }
    }
  }

  #sortBooks() {
    // BUY: highest price first, then earliest timestamp
    this.buyOrders.sort((a, b) => {
      if (b.price !== a.price) return b.price - a.price;
      return new Date(a.timestamp) - new Date(b.timestamp);
    });

    // SELL: lowest price first, then earliest timestamp
    this.sellOrders.sort((a, b) => {
      if (a.price !== b.price) return a.price - b.price;
      return new Date(a.timestamp) - new Date(b.timestamp);
    });
  }

  getOrderBook() {
    const buys = this.buyOrders
      .map((o) => ({ price: o.price, quantity: o.remaining }))
      .sort((a, b) => b.price - a.price);

    const sells = this.sellOrders
      .map((o) => ({ price: o.price, quantity: o.remaining }))
      .sort((a, b) => a.price - b.price);

    return { buys, sells };
  }

  getTrades() {
    return [...this.trades].map((t) => ({
      price: t.price,
      quantity: t.quantity,
      timestamp: t.timestamp
    }));
  }

  getStats() {
    return {
      totalBuyOrders: this.buyOrders.length,
      totalSellOrders: this.sellOrders.length,
      totalTradesExecuted: this.trades.length
    };
  }
}

