import { Router, type IRouter } from "express";
import healthRouter from "./health";
import personsRouter from "./persons";
import familiesRouter from "./families";
import relationshipsRouter from "./relationships";
import locationsRouter from "./locations";
import eventsRouter from "./events";
import mediaRouter from "./media";
import searchRouter from "./search";
import discoveryRouter from "./discovery";
import dashboardRouter from "./dashboard";
import gedcomRouter from "./gedcom";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/persons", personsRouter);
router.use("/families", familiesRouter);
router.use("/relationships", relationshipsRouter);
router.use("/locations", locationsRouter);
router.use("/events", eventsRouter);
router.use("/media", mediaRouter);
router.use("/search", searchRouter);
router.use("/discovery", discoveryRouter);
router.use("/dashboard", dashboardRouter);
router.use("/gedcom", gedcomRouter);
router.use("/notifications", notificationsRouter);

export default router;
