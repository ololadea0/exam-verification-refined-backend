import { Router } from "express";
import {
    createExam,
    deleteExam,
    getExams,
    updateExam
} from "../controllers/examController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", authorize("admin", "invigilator"), getExams);
router.post(
    "/",
    authorize("admin"),
    validate({
        course: { required: true, type: "string" },
        session: { required: true, type: "string" },
        semester: { required: true, type: "string" },
        hall: { required: true, type: "string" },
        startsAt: { required: true },
        endsAt: { required: true }
    }),
    createExam
);
router.put("/:id", authorize("admin"), updateExam);
router.delete("/:id", authorize("admin"), deleteExam);

export default router;
