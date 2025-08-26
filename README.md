## Trade System – Portfolio & PnL Tracker

Service that records trades and reports portfolio and PnL using **average cost basis**.

### Tech
- Node + Express + TypeScript
- In-memory storage (single user)

### Assumptions
- Single user only; no auth.
- **Average cost basis** for sells against open buy lots (not FIFO).
- Long-only (cannot sell more than current position). An error is returned if insufficient quantity.
- Prices for Unrealized PnL are hardcoded in `src/domain/prices.ts`.
- Position lots are stored and managed using average cost calculations.

### Install & Run
```bash
npm install
npm run dev
# or build & run
npm run build && npm start
```

Server listens on `PORT` env (default 3001).

### Endpoints
- POST `/api/trade` – record a trade
  - Body:
  ```json
  { "id": "t1", "symbol": "BTC", "side": "buy", "price": 40000, "quantity": 1, "timestamp": 1700000000000 }
  ```
- GET `/api/portfolio` – current holdings per symbol
- GET `/api/portfolio/pnl` – realized and unrealized PnL

### Example Flow
```bash
# Add trades
curl -s -X POST localhost:3001/api/trade \
  -H 'content-type: application/json' \
  -d '{"id":"1","symbol":"BTC","side":"buy","price":40000,"quantity":1,"timestamp":1700000000001}'

curl -s -X POST localhost:3001/api/trade \
  -H 'content-type: application/json' \
  -d '{"id":"2","symbol":"BTC","side":"buy","price":42000,"quantity":1,"timestamp":1700000000002}'

curl -s localhost:3001/api/portfolio | jq

curl -s -X POST localhost:3001/api/trade \
  -H 'content-type: application/json' \
  -d '{"id":"3","symbol":"BTC","side":"sell","price":43000,"quantity":1,"timestamp":1700000000003}'

curl -s localhost:3001/api/portfolio/pnl | jq
```

**Note**: With average cost basis, selling 1 BTC at 43000 when you have 2 BTC at average cost of 41000 will realize PnL of 2000 (43000 - 41000), not 3000 as it would with FIFO. The system maintains position lots and calculates weighted average costs for all PnL calculations.

### Configuration
Edit `src/domain/prices.ts` to adjust latest prices used for Unrealized PnL:

### Tests (optional bonus)
If you add tests later:
```bash
npm test
```


