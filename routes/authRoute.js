import { Router } from "express";
import {
    getMe,
    loginUser,
    logoutUser,
    registerUser,
    changePassword
} from "../controllers/authController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validationMiddleware.js";

const router = Router();

router.post(
    "/register",
    protect,
    authorize("admin"),
    validate({
        name: { required: true, type: "string" },
        email: { required: true, type: "string" },
        role: { required: true, type: "string" }
    }),
    registerUser
);
router.post(
    "/login",
    validate({
        email: { required: true, type: "string" },
        password: { required: true, type: "string" }
    }),
    loginUser
);
router.get("/me", protect, getMe);
router.patch(
    "/change-password",
    protect,
    validate({
        currentPassword: { required: true, type: "string" },
        newPassword: { required: true, type: "string" }
    }),
    changePassword
);
router.post("/logout", logoutUser);

export default router;
