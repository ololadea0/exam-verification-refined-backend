import { Router } from "express";
import { getLogs } from "../controllers/logController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const logRoutes = Router();

logRoutes.get("/", protect, authorize("admin", "invigilator"), getLogs);

export default logRoutes;
