import type { Trade } from "../domain/types";
import type { Store } from "../domain/store";
import { getOrCreateSymbolState } from "./utils";

export class TradeManager {
  private trades: Trade[] = [];
  private store: Store;

  constructor(store: Store) {
    this.store = store;
  }

  async addTrade(trade: Trade): Promise<void> {
    if (trade.quantity <= 0) throw new Error("quantity must be positive");
    if (trade.price < 0) throw new Error("price must be non-negative");

    this.trades.push(trade);
    const state = await getOrCreateSymbolState(trade.symbol, this.store);

    if (trade.side === "buy") {
      state.lots.push({ price: trade.price, quantity: trade.quantity });
      return;
    }

    // Sell: use average cost basis to realize PnL
    const totalQuantity = state.lots.reduce((sum, lot) => sum + lot.quantity, 0);
    if (totalQuantity < trade.quantity) {
      throw new Error(
        `Insufficient position to sell for symbol ${trade.symbol}`
      );
    }

    // Calculate weighted average cost
    const totalCost = state.lots.reduce((sum, lot) => sum + lot.price * lot.quantity, 0);
    const averageCost = totalCost / totalQuantity;
    
    // Calculate realized PnL
    const pnlPerUnit = trade.price - averageCost;
    const realizedPnL = pnlPerUnit * trade.quantity;
    state.realizedPnL += realizedPnL;

    // Reduce quantity proportionally from all lots
    const reductionRatio = trade.quantity / totalQuantity;
    for (const lot of state.lots) {
      const reduction = lot.quantity * reductionRatio;
      lot.quantity -= reduction;
    }

    // Remove lots with zero or negative quantity
    state.lots = state.lots.filter(lot => lot.quantity > 0);
  }

  getTrades(): Trade[] {
    return [...this.trades];
  }
}
