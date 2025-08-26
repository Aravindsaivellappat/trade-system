import type { SymbolState, Store } from "../../domain/store";

export async function getOrCreateSymbolState(
  symbol: string,
  store: Store
): Promise<SymbolState> {
  return store.getOrCreateSymbolState(symbol);
}
