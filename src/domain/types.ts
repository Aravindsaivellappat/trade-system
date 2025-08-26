export type TradeSide = 'buy' | 'sell';

export interface Trade {
  id: string;
  symbol: string; // e.g., BTC, ETH
  side: TradeSide;
  price: number; // executed price per unit
  quantity: number; // executed quantity (positive numbers)
  timestamp: number; // epoch millis
}

export interface Lot {
  price: number;
  quantity: number;
}

export interface SymbolPosition {
  symbol: string;
  totalQuantity: number;
  averageEntryPrice: number; // weighted avg over remaining lots; 0 if flat
  costBasis: number; // totalQuantity * averageEntryPrice
}

export interface PortfolioSummary {
  positions: SymbolPosition[];
}

export interface PnLSummary {
  realized: number;
  unrealized: number;
  perSymbol: Record<string, { realized: number; unrealized: number }>;
}


