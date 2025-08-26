import { Router } from 'express';
import type { Trade } from '../../domain/types';
import { tradeManager } from '../../services';

export const tradeRouter = Router();

// POST /trades: { id, symbol, side: 'buy'|'sell', price, quantity, timestamp }
tradeRouter.post('/', async (req, res) => {
    try {
      const body = req.body as Partial<Trade>;
      if (!body) return res.status(400).json({ error: 'Invalid JSON body' });
  
      const { id, symbol, side, price, quantity, timestamp } = body;
  
      if (typeof id !== 'string' || !id) return res.status(400).json({ error: 'id required' });
      if (typeof symbol !== 'string' || !symbol) return res.status(400).json({ error: 'symbol required' });
      if (side !== 'buy' && side !== 'sell') return res.status(400).json({ error: "side must be 'buy' or 'sell'" });
      if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) return res.status(400).json({ error: 'price must be a non-negative number' });
      if (typeof quantity !== 'number' || !Number.isFinite(quantity) || quantity <= 0) return res.status(400).json({ error: 'quantity must be a positive number' });
      if (typeof timestamp !== 'number' || !Number.isFinite(timestamp) || timestamp <= 0) return res.status(400).json({ error: 'timestamp must be a positive epoch millis' });
  
      await tradeManager.addTrade({ id, symbol, side, price, quantity, timestamp });
      return res.status(201).json({ ok: true });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message ?? 'failed to add trade' });
    }
});