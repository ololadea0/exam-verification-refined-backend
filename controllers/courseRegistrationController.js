import asyncHandler from "express-async-handler";
import Course from "../models/courseModel.js";
import CourseRegistration from "../models/courseRegistrationModel.js";
import Student from "../models/studentModel.js";

const getRequestStudent = async (req) => {
    if (req.user.role === "student")
    {
        return Student.findOne({ user: req.user._id });
    }

    if (req.body.student)
    {
        return Student.findById(req.body.student);
    }

    return null;
};

export const registerCourses = asyncHandler(async (req, res) => {
    const { courses = [] } = req.body;
    const student = await getRequestStudent(req);

    if (!student)
    {
        res.status(404);
        throw new Error("Student profile not found");
    }

    if (!Array.isArray(courses) || courses.length === 0)
    {
        res.status(400);
        throw new Error("At least one course is required");
    }

    const availableCourses = await Course.find({
        _id: { $in: courses },
        active: true
    });

    if (availableCourses.length !== courses.length)
    {
        res.status(400);
        throw new Error("One or more courses are not available");
    }

    const registrations = [];

    for (const course of availableCourses)
    {
        const registration = await CourseRegistration.findOneAndUpdate(
            {
                student: student._id,
                course: course._id,
                session: course.session,
                semester: course.semester
            },
            {
                student: student._id,
                course: course._id,
                session: course.session,
                semester: course.semester,
                status: "registered"
            },
            {
                new: true,
                upsert: true,
                runValidators: true
            }
        );

        registrations.push(registration);
    }

    student.assignedCourses = Array.from(new Set([
        ...student.assignedCourses.map((id) => id.toString()),
        ...courses
    ]));
    await student.save();

    res.status(201).json(registrations);
});

export const getMyCourseRegistrations = asyncHandler(async (req, res) => {
    const student = await Student.findOne({ user: req.user._id });

    if (!student)
    {
        res.status(404);
        throw new Error("Student profile not found");
    }

    const registrations = await CourseRegistration.find({ student: student._id })
        .populate("course", "code title department semester session")
        .sort({ createdAt: -1 });

    res.json(registrations);
});

export const getCourseRegistrations = asyncHandler(async (req, res) => {
    const filter = {};

    for (const key of ["student", "course", "session", "semester", "status"])
    {
        if (req.query[key] !== undefined)
        {
            filter[key] = req.query[key];
        }
    }

    const registrations = await CourseRegistration.find(filter)
        .populate("student", "name matric_number department")
        .populate("course", "code title department semester session")
        .sort({ createdAt: -1 });

    res.json(registrations);
});
