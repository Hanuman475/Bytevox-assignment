import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = 'http://localhost:3001/api';

function formatTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString();
  } catch {
    return iso;
  }
}

export default function App() {
  const [side, setSide] = useState('BUY');
  const [price, setPrice] = useState('100');
  const [quantity, setQuantity] = useState('1');

  const [orderbook, setOrderbook] = useState({ buys: [], sells: [] });
  const [trades, setTrades] = useState([]);
  const [stats, setStats] = useState({
    totalBuyOrders: 0,
    totalSellOrders: 0,
    totalTradesExecuted: 0
  });

  const [submitting, setSubmitting] = useState(false);

  const totalBuyQty = useMemo(
    () => orderbook.buys.reduce((s, o) => s + Number(o.quantity || 0), 0),
    [orderbook]
  );
  const totalSellQty = useMemo(
    () => orderbook.sells.reduce((s, o) => s + Number(o.quantity || 0), 0),
    [orderbook]
  );

  async function refreshAll() {
    const [obRes, trRes, stRes] = await Promise.all([
      fetch(`${API_BASE}/orderbook`),
      fetch(`${API_BASE}/trades`),
      fetch(`${API_BASE}/stats`)
    ]);

    setOrderbook(await obRes.json());
    setTrades(await trRes.json());
    setStats(await stRes.json());
  }

  useEffect(() => {
    refreshAll();
  }, []);

  async function submitOrder(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const body = {
        side,
        price: Number(price),
        quantity: Number(quantity)
      };

      await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      await refreshAll();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <h1>ByteVox • BYTE Exchange</h1>

      <div className="cards">
        <div className="card">
          <div className="label">Total Buy Orders</div>
          <div className="value">{stats.totalBuyOrders}</div>
          <div className="sub">Total Buy Qty: {totalBuyQty}</div>
        </div>
        <div className="card">
          <div className="label">Total Sell Orders</div>
          <div className="value">{stats.totalSellOrders}</div>
          <div className="sub">Total Sell Qty: {totalSellQty}</div>
        </div>
        <div className="card">
          <div className="label">Total Trades Executed</div>
          <div className="value">{stats.totalTradesExecuted}</div>
        </div>
      </div>

      <div className="grid">
        <form className="panel" onSubmit={submitOrder}>
          <h2>Order Entry</h2>

          <div className="row">
            <label>Side</label>
            <select value={side} onChange={(e) => setSide(e.target.value)}>
              <option value="BUY">BUY</option>
              <option value="SELL">SELL</option>
            </select>
          </div>

          <div className="row">
            <label>Price</label>
            <input value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>

          <div className="row">
            <label>Quantity</label>
            <input value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          </div>

          <button disabled={submitting} type="submit">
            {submitting ? 'Submitting...' : 'Submit Order'}
          </button>

          <p className="hint">
            Limit orders match automatically when <b>BUY price ≥ SELL price</b>.
          </p>
        </form>

        <div className="panel">
          <h2>Order Book</h2>
          <div className="books">
            <div className="book">
              <h3>Buys</h3>
              <div className="table">
                <div className="th">Price</div>
                <div className="th">Quantity</div>
                {orderbook.buys.map((o, idx) => (
                  <React.Fragment key={`${o.price}-${idx}`}>
                    <div className="td">{o.price}</div>
                    <div className="td">{o.quantity}</div>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="book">
              <h3>Sells</h3>
              <div className="table">
                <div className="th">Price</div>
                <div className="th">Quantity</div>
                {orderbook.sells.map((o, idx) => (
                  <React.Fragment key={`${o.price}-${idx}`}>
                    <div className="td">{o.price}</div>
                    <div className="td">{o.quantity}</div>
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <h2>Trade History</h2>
          <div className="table">
            <div className="th">Price</div>
            <div className="th">Quantity</div>
            <div className="th">Time</div>

            {trades.length === 0 ? (
              <div className="empty">No trades yet.</div>
            ) : (
              trades
                .slice()
                .reverse()
                .map((t, idx) => (
                  <React.Fragment key={`${t.timestamp}-${idx}`}>
                    <div className="td">{t.price}</div>
                    <div className="td">{t.quantity}</div>
                    <div className="td">{formatTime(t.timestamp)}</div>
                  </React.Fragment>
                ))
            )}
          </div>
        </div>
      </div>

      <footer className="footer">In-memory simulation • no auth • no payments • no wallets</footer>
    </div>
  );
}

