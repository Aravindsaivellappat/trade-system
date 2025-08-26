import { prices } from "./prices";
import type { Lot } from "./types";

export interface SymbolState {
  lots: Lot[];
  realizedPnL: number;
}

export class Store {
  private symbolToState: Map<string, SymbolState>;
  private latestPriceBySymbol: Record<string, number>;

  constructor() {
    this.symbolToState = new Map();
    this.latestPriceBySymbol = prices;
  }

  getState(): Map<string, SymbolState> {
    return this.symbolToState;
  }

  getSymbolState(symbol: string): SymbolState | undefined {
    return this.symbolToState.get(symbol);
  }

  setSymbolState(symbol: string, state: SymbolState): void {
    this.symbolToState.set(symbol, state);
  }

  getOrCreateSymbolState(symbol: string): SymbolState {
    let state = this.symbolToState.get(symbol);
    if (!state) {
      state = { lots: [], realizedPnL: 0 };
      this.symbolToState.set(symbol, state);
    }
    return state;
  }

  getLatestPrice(symbol: string): number | undefined {
    return this.latestPriceBySymbol[symbol];
  }

  setLatestPrice(symbol: string, price: number): void {
    this.latestPriceBySymbol[symbol] = price;
  }

  getAllLatestPrices(): Record<string, number> {
    return { ...this.latestPriceBySymbol };
  }
}

// Singleton instance
export const store = new Store();