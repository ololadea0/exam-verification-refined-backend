import { Router } from "express";
import {
    endVerificationSession,
    getSessionLogs,
    startVerificationSession
} from "../controllers/verificationSessionController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

router.use(protect);

router.post(
    "/",
    authorize("invigilator"),
    validate({
        exam: { required: true, type: "string" }
    }),
    startVerificationSession
);
router.patch("/:id/end", authorize("invigilator"), endVerificationSession);
router.get("/:id/logs", authorize("admin", "invigilator"), getSessionLogs);

export default router;
