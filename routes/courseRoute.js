import { Router } from "express";
import {
    createCourse,
    deleteCourse,
    getCourses,
    updateCourse
} from "../controllers/courseController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", authorize("admin", "invigilator", "student"), getCourses);
router.post(
    "/",
    authorize("admin"),
    validate({
        code: { required: true, type: "string" },
        title: { required: true, type: "string" },
        department: { required: true, type: "string" },
        semester: { required: true, type: "string" },
        session: { required: true, type: "string" }
    }),
    createCourse
);
router.put("/:id", authorize("admin"), updateCourse);
router.delete("/:id", authorize("admin"), deleteCourse);

export default router;
