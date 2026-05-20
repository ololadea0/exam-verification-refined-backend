import { Router } from "express";
import { verifyStudent } from "../controllers/verifyStudentController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const verifyStudentRoutes = Router();

verifyStudentRoutes.post('/', protect, authorize("invigilator", "admin"), verifyStudent);

export default verifyStudentRoutes;
