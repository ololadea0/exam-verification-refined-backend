import { Router } from "express";
import { verifyExamStudent } from "../controllers/verificationController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

router.use(protect);

router.post(
    "/exam",
    authorize("invigilator"),
    validate({
        image: { required: true, type: "string" },
        exam: { required: true, type: "string" }
    }),
    verifyExamStudent
);

export default router;
