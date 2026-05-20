import asyncHandler from "express-async-handler";
import Course from "../models/courseModel.js";
import Exam from "../models/examModel.js";
import User from "../models/userModel.js";

const validateExamDates = (startsAt, endsAt) => {
    const start = new Date(startsAt);
    const end = new Date(endsAt);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start)
    {
        throw new Error("Exam start and end times are invalid");
    }

    return { start, end };
};

export const createExam = asyncHandler(async (req, res) => {
    const { course, session, semester, hall, startsAt, endsAt, invigilators = [] } = req.body;
    const { start, end } = validateExamDates(startsAt, endsAt);
    const existingCourse = await Course.findById(course);

    if (!existingCourse)
    {
        res.status(404);
        throw new Error("Course not found");
    }

    const validInvigilators = await User.find({
        _id: { $in: invigilators },
        role: "invigilator"
    });

    if (validInvigilators.length !== invigilators.length)
    {
        res.status(400);
        throw new Error("One or more invigilators are invalid");
    }

    const exam = await Exam.create({
        course,
        session,
        semester,
        hall,
        startsAt: start,
        endsAt: end,
        invigilators
    });

    res.status(201).json(exam);
});

export const getExams = asyncHandler(async (req, res) => {
    const filter = {};

    for (const key of ["course", "session", "semester", "status"])
    {
        if (req.query[key] !== undefined)
        {
            filter[key] = req.query[key];
        }
    }

    const exams = await Exam.find(filter)
        .populate("course", "code title department")
        .populate("invigilators", "name email role")
        .sort({ startsAt: 1 });

    res.json(exams);
});

export const updateExam = asyncHandler(async (req, res) => {
    if (req.body.startsAt || req.body.endsAt)
    {
        const current = await Exam.findById(req.params.id);

        if (!current)
        {
            res.status(404);
            throw new Error("Exam not found");
        }

        const { start, end } = validateExamDates(
            req.body.startsAt || current.startsAt,
            req.body.endsAt || current.endsAt
        );

        req.body.startsAt = start;
        req.body.endsAt = end;
    }

    const exam = await Exam.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
    )
        .populate("course", "code title department")
        .populate("invigilators", "name email role");

    if (!exam)
    {
        res.status(404);
        throw new Error("Exam not found");
    }

    res.json(exam);
});

export const deleteExam = asyncHandler(async (req, res) => {
    const exam = await Exam.findById(req.params.id);

    if (!exam)
    {
        res.status(404);
        throw new Error("Exam not found");
    }

    await exam.deleteOne();
    res.json({ message: "Exam deleted successfully" });
});
