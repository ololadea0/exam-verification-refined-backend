import asyncHandler from "express-async-handler";
import Exam from "../models/examModel.js";
import VerificationSession from "../models/verificationSessionModel.js";
import { getVerificationLogs } from "../services/verificationLogService.js";

const assertAssignedInvigilator = (exam, invigilatorId) => {
    const allowed = exam.invigilators.some(
        (id) => id.toString() === invigilatorId.toString()
    );

    if (!allowed)
    {
        throw Object.assign(new Error("Invigilator is not assigned to this exam"), { statusCode: 403 });
    }
};

export const startVerificationSession = asyncHandler(async (req, res) => {
    const { exam: examId, deviceInfo = {} } = req.body;
    const exam = await Exam.findById(examId).populate("course");

    if (!exam)
    {
        res.status(404);
        throw new Error("Exam not found");
    }

    const courseAllows = exam.course?.invigilators?.some(
        (id) => id.toString() === req.user._id.toString()
    );

    if (!courseAllows)
    {
        assertAssignedInvigilator(exam, req.user._id);
    }

    const session = await VerificationSession.findOneAndUpdate(
        {
            exam: exam._id,
            invigilator: req.user._id,
            status: "active"
        },
        {
            exam: exam._id,
            invigilator: req.user._id,
            deviceInfo,
            startedAt: new Date(),
            status: "active",
            endedAt: undefined
        },
        {
            new: true,
            upsert: true,
            runValidators: true
        }
    );

    exam.status = "active";
    await exam.save();

    res.status(201).json(session);
});

export const endVerificationSession = asyncHandler(async (req, res) => {
    const session = await VerificationSession.findOneAndUpdate(
        {
            _id: req.params.id,
            invigilator: req.user._id,
            status: "active"
        },
        {
            status: "ended",
            endedAt: new Date()
        },
        { new: true }
    );

    if (!session)
    {
        res.status(404);
        throw new Error("Active verification session not found");
    }

    res.json(session);
});

export const getSessionLogs = asyncHandler(async (req, res) => {
    const logs = await getVerificationLogs({
        verificationSession: req.params.id
    });

    res.json(logs);
});
