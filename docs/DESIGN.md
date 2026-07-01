# Design Decisions: ByteVox Simplified Matching Engine

## Matching Logic
We support **limit orders** only.

- **BUY** order can match if `buy.price >= sell.price`.
- **SELL** order can match if `sell.price <= buy.price`.

### Priority Rules
To keep the simulation deterministic and easy to understand:
- **Order book sorting (open orders)**
  - BUYs: highest price first, then earliest timestamp (FIFO)
  - SELLs: lowest price first, then earliest timestamp (FIFO)

### Execution & Partial Fills
When a new order is submitted:
1. The engine scans the opposing side in sorted order.
2. For each compatible opposing order, it fills as much as possible:
   - `fill = min(remainingIncoming, remainingMaker)`
3. If one side is fully filled, it is removed from the book.
4. If the incoming order is only partially filled, the remaining quantity stays as an open limit order.

### Trade Price
This implementation uses a simplified pricing rule:
- For a BUY-initiated match, **trade price = maker SELL price**
- For a SELL-initiated match, **trade price = maker BUY price**

Both yield consistent “maker price” execution.

## Data Structures

### Orders (in-memory)
Open orders are stored as arrays:
- `buyOrders`: array of `{ id, side, price, quantity, remaining, timestamp }`
- `sellOrders`: same shape

On each match attempt and after inserting a remainder, the engine sorts the book using the priority rules above.

### Trades (in-memory)
Completed trades are appended to:
- `trades`: array of `{ id, price, quantity, buyOrderId, sellOrderId, timestamp }`

The API returns a projection: `price | quantity | timestamp`.

## Scaling Considerations (100,000 active orders)
The current implementation is correct for the assignment but not optimized for scale.

### Bottleneck
Sorting arrays on each submission is `O(n log n)` and becomes expensive at high order rates.

### Improvements
- Replace arrays with **price-level maps**:
  - `buyLevels: Map<price, queue>`
  - `sellLevels: Map<price, queue>`
- Maintain best prices using:
  - a **max-heap** for buy prices
  - a **min-heap** for sell prices
- Keep FIFO per price level using linked lists or queues.

This reduces matching to roughly:
- `O(log P)` for best-price lookup (P = number of price levels)
- `O(k)` for fills across consumed price levels

### Trade throughput (10,000 trades/min)
- Use bulk/append-only structures for trades
- Consider a bounded in-memory ring buffer plus background persistence (if persistent storage were required)
- Avoid returning full trade history on every request; use pagination or “since cursor” in a real system.

## Notes
- Storage is **in-memory** by design for speed of implementation.
- No authentication or account/wallet logic is included per requirements.

