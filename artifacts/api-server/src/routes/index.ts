import { Router, type IRouter } from "express";
import healthRouter from "./health";
import settingsRouter from "./settings";
import shiftsRouter from "./shifts";
import travelDaysRouter from "./travel-days";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(settingsRouter);
router.use(shiftsRouter);
router.use(travelDaysRouter);
router.use(dashboardRouter);

export default router;
