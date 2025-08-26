import type { Store } from "../domain/store";
import type {
  PnLSummary,
  PortfolioSummary,
  SymbolPosition,
} from "../domain/types";

export class PortfolioManager {
  private store: Store;

  constructor(store: Store) {
    this.store = store;
  }

  async getPortfolio(): Promise<PortfolioSummary> {
    const positions: SymbolPosition[] = [];
    const symbolToState = this.store.getState();
    
    for (const [symbol, state] of symbolToState.entries()) {
      const totalQuantity = state.lots.reduce(
        (sum, l) => sum + l.quantity,
        0
      );
      let avg = 0;
      if (totalQuantity > 0) {
        const totalCost = state.lots.reduce(
          (sum, l) => sum + l.price * l.quantity,
          0
        );
        avg = totalCost / totalQuantity;
      }
      positions.push({
        symbol,
        totalQuantity,
        averageEntryPrice: totalQuantity > 0 ? Number(avg.toFixed(8)) : 0,
        costBasis: Number((avg * totalQuantity).toFixed(8)),
      });
    }
    return { positions };
  }

  async getPnL(): Promise<PnLSummary> {
    const portfolio = await this.getPortfolio();
    const perSymbol: Record<string, { realized: number; unrealized: number }> =
      {};
    let realized = 0;
    let unrealized = 0;

    for (const position of portfolio.positions) {
      const state = this.store.getSymbolState(position.symbol)!;
      const latest =
        this.store.getLatestPrice(position.symbol) ?? position.averageEntryPrice;
      const symbolUnrealized =
        (latest - position.averageEntryPrice) * position.totalQuantity;
      perSymbol[position.symbol] = {
        realized: Number(state.realizedPnL.toFixed(8)),
        unrealized: Number(symbolUnrealized.toFixed(8)),
      };
      realized += state.realizedPnL;
      unrealized += symbolUnrealized;
    }

    return {
      realized: Number(realized.toFixed(8)),
      unrealized: Number(unrealized.toFixed(8)),
      perSymbol,
    };
  }
}
