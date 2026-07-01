import { Router } from 'express';

export function createRoutes(engine) {
  const router = Router();

  router.post('/orders', (req, res) => {
    const { side, price, quantity } = req.body || {};

    if (!side || (side !== 'BUY' && side !== 'SELL')) {
      return res.status(400).json({ error: 'side must be BUY or SELL' });
    }
    const p = Number(price);
    const q = Number(quantity);
    if (!Number.isFinite(p) || p <= 0) {
      return res.status(400).json({ error: 'price must be a positive number' });
    }
    if (!Number.isFinite(q) || q <= 0) {
      return res.status(400).json({ error: 'quantity must be a positive number' });
    }

    const result = engine.submitLimitOrder({ side, price: p, quantity: q });
    return res.json(result);
  });

  router.get('/orderbook', (_req, res) => {
    return res.json(engine.getOrderBook());
  });

  router.get('/trades', (_req, res) => {
    return res.json(engine.getTrades());
  });

  router.get('/stats', (_req, res) => {
    return res.json(engine.getStats());
  });

  return router;
}

