import { Router } from "express";
import { tradeRouter } from "./routes/trade";
import { portfolioRouter } from "./routes/portfolio";

export const apiRouter = Router();

apiRouter.use("/trade", tradeRouter);
apiRouter.use("/portfolio", portfolioRouter);

apiRouter.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
