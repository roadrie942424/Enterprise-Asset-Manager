import { Router, type IRouter } from "express";
import healthRouter from "./health";
import candidatesRouter from "./candidates";
import jobsRouter from "./jobs";
import interviewsRouter from "./interviews";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(candidatesRouter);
router.use(jobsRouter);
router.use(interviewsRouter);
router.use(dashboardRouter);

export default router;
