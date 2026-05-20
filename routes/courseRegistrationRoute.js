import { Router } from "express";
import {
    getCourseRegistrations,
    getMyCourseRegistrations,
    registerCourses
} from "../controllers/courseRegistrationController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", authorize("admin"), getCourseRegistrations);
router.get("/me", authorize("student"), getMyCourseRegistrations);
router.post(
    "/",
    authorize("admin", "student"),
    validate({
        courses: { required: true, type: "array" }
    }),
    registerCourses
);

export default router;
