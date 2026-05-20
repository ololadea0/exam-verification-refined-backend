import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/adminModel.js";
import User from "../models/userModel.js";

const cookieName = "authToken";

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 30 * 24 * 60 * 60 * 1000
};

const signToken = (user) =>
    jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );

const signLegacyAdminToken = (admin) =>
    jwt.sign(
        {
            id: admin._id,
            role: "admin",
            type: "admin-legacy"
        },
        process.env.JWT_SECRET,
        { expiresIn: "30d" }
    );

const userResponse = (user, token = undefined) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    staffId: user.staffId,
    student: user.student,
    mustChangePassword: user.mustChangePassword,
    token
});

const getInitialPassword = ({ role, password, matric_number, staffId }) => {
    if (role === "student")
    {
        return matric_number;
    }

    if (role === "invigilator")
    {
        return staffId;
    }

    return password;
};

export const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, role, matric_number, staffId } = req.body;

    if (!name || !email || !role)
    {
        res.status(400);
        throw new Error("Name, email and role are required");
    }

    if (!["admin", "invigilator", "student"].includes(role))
    {
        res.status(400);
        throw new Error("Invalid user role");
    }

    if (role === "student" && !matric_number)
    {
        res.status(400);
        throw new Error("Matric number is required for student accounts");
    }

    if (role === "invigilator" && !staffId)
    {
        res.status(400);
        throw new Error("Staff ID is required for invigilator accounts");
    }

    if (role === "admin" && !password)
    {
        res.status(400);
        throw new Error("Password is required for admin accounts");
    }

    const exists = await User.findOne({ email });

    if (exists)
    {
        res.status(409);
        throw new Error("User already exists");
    }

    const initialPassword = getInitialPassword({
        role,
        password,
        matric_number,
        staffId
    });

    const hashedPassword = await bcrypt.hash(initialPassword, 10);
    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        role,
        staffId,
        mustChangePassword: role !== "admin",
        createdBy: req.user?._id
    });

    const token = signToken(user);

    res.status(201).json({
        ...userResponse(user),
        initialPassword:
            role === "admin"
                ? undefined
                : initialPassword,
        token:
            role === "admin"
                ? token
                : undefined
    });
});

export const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password)
    {
        res.status(400);
        throw new Error("Email and password are required");
    }

    let user = await User.findOne({ email });

    if (!user)
    {
        const admin = await Admin.findOne({ email });

        if (admin && (await bcrypt.compare(password, admin.password)))
        {
            const token = signLegacyAdminToken(admin);
            res.cookie(cookieName, token, cookieOptions);

            return res.json({
                _id: admin._id,
                name: admin.name,
                email: admin.email,
                role: "admin",
                mustChangePassword: false,
                token
            });
        }
    }

    if (!user || !(await bcrypt.compare(password, user.password)))
    {
        res.status(401);
        throw new Error("Invalid email or password");
    }

    if (!user.active)
    {
        res.status(403);
        throw new Error("User account is disabled");
    }

    const token = signToken(user);
    res.cookie(cookieName, token, cookieOptions);

    res.json(userResponse(user, token));
});

export const getMe = asyncHandler(async (req, res) => {
    res.json(userResponse(req.user));
});

export const logoutUser = asyncHandler(async (req, res) => {
    res.clearCookie(cookieName, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    });

    res.json({ message: "Logged out successfully" });
});

export const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
    {
        res.status(400);
        throw new Error("Current password and new password are required");
    }

    if (newPassword.length < 8)
    {
        res.status(400);
        throw new Error("New password must be at least 8 characters");
    }

    const user = await User.findById(req.user._id);

    if (!user || !(await bcrypt.compare(currentPassword, user.password)))
    {
        res.status(401);
        throw new Error("Current password is incorrect");
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.mustChangePassword = false;
    user.passwordChangedAt = new Date();
    await user.save();

    res.json({
        message: "Password changed successfully",
        mustChangePassword: false
    });
});
