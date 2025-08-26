import { Router } from "express";
import { portfolioManager } from "../../services";

export const portfolioRouter = Router();

// GET /portfolio
portfolioRouter.get("/", async (_req, res) => {
  try {
    const portfolio = await portfolioManager.getPortfolio();
    return res.json(portfolio);
  } catch (error) {
    return res.status(500).json({ error: "Failed to get portfolio" });
  }
});

// GET /pnl
portfolioRouter.get("/pnl", async (_req, res) => {
  try {
    const pnl = await portfolioManager.getPnL();
    return res.json(pnl);
  } catch (error) {
    return res.status(500).json({ error: "Failed to get PnL" });
  }
});
