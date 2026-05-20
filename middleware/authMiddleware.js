import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";
import Admin from "../models/adminModel.js";
import User from "../models/userModel.js";

const protect = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization || "";
    const bearerToken = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : null;
    const token = bearerToken || req.cookies?.authToken || req.cookies?.adminToken;

    if (!token)
    {
        return res.status(401).json({
            message: "Not authorized, no session"
        });
    }

    try
    {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        let user = null;

        if (decoded.type !== "admin-legacy")
        {
            user = await User.findById(decoded.id).select("-password");
        }

        if (!user && (!decoded.type || decoded.type === "admin-legacy"))
        {
            const admin = await Admin.findById(decoded.id).select("-password");

            if (admin)
            {
                user = {
                    ...admin.toObject(),
                    role: "admin",
                    legacyAdmin: true
                };
            }
        }

        if (!user || user.active === false)
        {
            return res.status(401).json({
                message: "Not authorized, user not found"
            });
        }

        req.user = user;
        req.admin = user.role === "admin" ? user : undefined;
        next();

    } catch (error)
    {
        return res.status(401).json({
            message: "Not authorized, session failed"
        });
    }
});

const authorize = (...roles) => (req, res, next) => {
    if (!req.user)
    {
        return res.status(401).json({ message: "Not authorized" });
    }

    if (!roles.includes(req.user.role))
    {
        return res.status(403).json({ message: "Forbidden" });
    }

    next();
};

export { authorize, protect };
