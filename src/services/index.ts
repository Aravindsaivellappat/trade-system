import { store } from "../domain/store";
import { TradeManager } from "./tradeManager";
import { PortfolioManager } from "./portfolioManager";

// Export the singleton store
export { store } from "../domain/store";

// Export service classes
export { TradeManager } from "./tradeManager";
export { PortfolioManager } from "./portfolioManager";

// Export factory functions to create service instances with injected store
export const createTradeManager = () => new TradeManager(store);
export const createPortfolioManager = () => new PortfolioManager(store);

// Export pre-configured service instances
export const tradeManager = new TradeManager(store);
export const portfolioManager = new PortfolioManager(store);