import asyncHandler from "express-async-handler";
import Course from "../models/courseModel.js";
import User from "../models/userModel.js";

export const createCourse = asyncHandler(async (req, res) => {
    const { code, title, department, semester, session, level, invigilators = [] } = req.body;

    const validInvigilators = await User.find({
        _id: { $in: invigilators },
        role: "invigilator"
    });

    if (validInvigilators.length !== invigilators.length)
    {
        res.status(400);
        throw new Error("One or more invigilators are invalid");
    }

    const course = await Course.create({
        code,
        title,
        department,
        semester,
        session,
        level,
        invigilators
    });

    res.status(201).json(course);
});

export const getCourses = asyncHandler(async (req, res) => {
    const filter = {};

    for (const key of ["semester", "session", "department", "active"])
    {
        if (req.query[key] !== undefined)
        {
            filter[key] = req.query[key];
        }
    }

    const courses = await Course.find(filter)
        .populate("invigilators", "name email role")
        .sort({ code: 1 });

    res.json(courses);
});

export const updateCourse = asyncHandler(async (req, res) => {
    const course = await Course.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    ).populate("invigilators", "name email role");

    if (!course)
    {
        res.status(404);
        throw new Error("Course not found");
    }

    res.json(course);
});

export const deleteCourse = asyncHandler(async (req, res) => {
    const course = await Course.findById(req.params.id);

    if (!course)
    {
        res.status(404);
        throw new Error("Course not found");
    }

    await course.deleteOne();
    res.json({ message: "Course deleted successfully" });
});
