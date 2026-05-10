import { Router, type IRouter } from "express";
import healthRouter from "./health";
import contentRouter from "./content";
import profileRouter from "./profile";

const router: IRouter = Router();

router.use(healthRouter);
router.use(contentRouter);
router.use(profileRouter);

export default router;
