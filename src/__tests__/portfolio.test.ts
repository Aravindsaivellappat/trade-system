import { store, tradeManager, portfolioManager } from '../services/index';

describe('PortfolioManager Average Cost and PnL', () => {
  beforeEach(() => {
    // Reset the store state for each test
    store.getState().clear();
    // Reset prices to default values
    store.setLatestPrice('BTC', 40000);
    store.setLatestPrice('ETH', 2000);
  });

  test('Example flow: buys, sell, portfolio and PnL', async () => {
    await tradeManager.addTrade({ id: '1', symbol: 'BTC', side: 'buy', price: 40000, quantity: 1, timestamp: 1 });
    await tradeManager.addTrade({ id: '2', symbol: 'BTC', side: 'buy', price: 42000, quantity: 1, timestamp: 2 });

    let portfolio = await portfolioManager.getPortfolio();
    const btcPos = portfolio.positions.find(p => p.symbol === 'BTC');
    expect(btcPos).toBeDefined();
    expect(btcPos!.totalQuantity).toBe(2);
    expect(btcPos!.averageEntryPrice).toBe(41000);

    await tradeManager.addTrade({ id: '3', symbol: 'BTC', side: 'sell', price: 43000, quantity: 1, timestamp: 3 });

    portfolio = await portfolioManager.getPortfolio();
    const btcPos2 = portfolio.positions.find(p => p.symbol === 'BTC');
    expect(btcPos2).toBeDefined();
    expect(btcPos2!.totalQuantity).toBe(1);
    expect(btcPos2!.averageEntryPrice).toBe(41000); // Average cost remains the same

    // Realized from selling: 43000 - 41000 = 2000 (using average cost)
    let pnl = await portfolioManager.getPnL();
    expect(pnl.perSymbol.BTC?.realized).toBe(2000);

    // Unrealized if latest 44000: (44000 - 41000) * 1 = 3000
    store.setLatestPrice('BTC', 44000);
    pnl = await portfolioManager.getPnL();
    expect(pnl.perSymbol.BTC?.unrealized).toBe(3000);
  });

  test('Selling more than position errors', async () => {
    await tradeManager.addTrade({ id: '1', symbol: 'ETH', side: 'buy', price: 2000, quantity: 1, timestamp: 1 });
    await expect(tradeManager.addTrade({ id: '2', symbol: 'ETH', side: 'sell', price: 2100, quantity: 2, timestamp: 2 }))
      .rejects.toThrow('Insufficient position to sell for symbol ETH');
  });

  test('Average cost behavior: multiple buys and sells', async () => {
    // Buy multiple lots
    await tradeManager.addTrade({ id: '1', symbol: 'BTC', side: 'buy', price: 40000, quantity: 2, timestamp: 1 });
    await tradeManager.addTrade({ id: '2', symbol: 'BTC', side: 'buy', price: 42000, quantity: 1, timestamp: 2 });
    
    // Sell 1.5 BTC - uses average cost of 40666.67
    await tradeManager.addTrade({ id: '3', symbol: 'BTC', side: 'sell', price: 45000, quantity: 1.5, timestamp: 3 });
    
    // Check realized PnL: (45000 - 40666.67) * 1.5 = 6500
    let pnl = await portfolioManager.getPnL();
    expect(pnl.perSymbol.BTC?.realized).toBe(6500);
    
    // Check remaining position: 1.5 BTC remaining
    let portfolio = await portfolioManager.getPortfolio();
    const btcPos = portfolio.positions.find(p => p.symbol === 'BTC');
    expect(btcPos!.totalQuantity).toBe(1.5);
    expect(btcPos!.averageEntryPrice).toBe(40666.66666667); // Average cost remains the same
  });

  test('Complete position liquidation', async () => {
    // Buy 2 BTC
    await tradeManager.addTrade({ id: '1', symbol: 'BTC', side: 'buy', price: 40000, quantity: 2, timestamp: 1 });
    
    // Sell entire position
    await tradeManager.addTrade({ id: '2', symbol: 'BTC', side: 'sell', price: 50000, quantity: 2, timestamp: 2 });
    
    // Check realized PnL: (50000 - 40000) * 2 = 20000
    let pnl = await portfolioManager.getPnL();
    expect(pnl.perSymbol.BTC?.realized).toBe(20000);
    
    // Check no remaining position
    let portfolio = await portfolioManager.getPortfolio();
    const btcPos = portfolio.positions.find(p => p.symbol === 'BTC');
    expect(btcPos!.totalQuantity).toBe(0);
  });
});


