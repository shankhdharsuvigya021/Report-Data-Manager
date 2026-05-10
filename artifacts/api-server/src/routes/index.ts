import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import notificationsRouter from "./notifications";
import scraperRouter from "./scraper";

const router: IRouter = Router();

router.use(healthRouter);
router.use(productsRouter);
router.use(notificationsRouter);
router.use(scraperRouter);

export default router;
