import asyncHandler from "express-async-handler";
import {
    getActiveVerificationContext,
    assertStudentExamEligibility
} from "../services/eligibilityService.js";
import { generateVerificationEmbedding } from "../services/embeddingService.js";
import { findBestStudentMatch } from "../services/faceMatchingService.js";
import { createVerificationLog } from "../services/verificationLogService.js";

export const verifyExamStudent = asyncHandler(async (req, res) => {
    const {
        image,
        exam: examId,
        verificationSession: verificationSessionId,
        deviceInfo = {}
    } = req.body;

    if (!image || !examId)
    {
        res.status(400);
        throw new Error("Image and exam are required");
    }

    const { exam, session } = await getActiveVerificationContext({
        examId,
        verificationSessionId,
        invigilatorId: req.user._id
    });

    let embeddingResult;

    try
    {
        embeddingResult = await generateVerificationEmbedding(image);
    } catch (error)
    {
        await createVerificationLog({
            exam,
            verificationSession: session,
            invigilator: req.user,
            course: exam.course,
            verified: false,
            reason: error.message,
            deviceInfo
        });

        res.status(400);
        throw error;
    }

    const match = await findBestStudentMatch(embeddingResult.embedding);

    if (!match.matched)
    {
        await createVerificationLog({
            student: match.student,
            exam,
            verificationSession: session,
            invigilator: req.user,
            course: exam.course,
            verified: false,
            confidence: match.similarity,
            reason: "No enrolled student matched the captured face",
            deviceInfo,
            metadata: {
                threshold: match.threshold,
                metrics: embeddingResult.metrics
            }
        });

        return res.status(404).json({
            verified: false,
            message: "No enrolled student matched the captured face",
            confidence: match.similarity,
            threshold: match.threshold
        });
    }

    try
    {
        await assertStudentExamEligibility({
            student: match.student,
            exam
        });
    } catch (error)
    {
        await createVerificationLog({
            student: match.student,
            exam,
            verificationSession: session,
            invigilator: req.user,
            course: exam.course,
            verified: false,
            confidence: match.similarity,
            reason: error.message,
            deviceInfo,
            metadata: {
                threshold: match.threshold,
                metrics: embeddingResult.metrics
            }
        });

        throw error;
    }

    const log = await createVerificationLog({
        student: match.student,
        exam,
        verificationSession: session,
        invigilator: req.user,
        course: exam.course,
        verified: true,
        confidence: match.similarity,
        reason: "Verified",
        deviceInfo,
        metadata: {
            threshold: match.threshold,
            metrics: embeddingResult.metrics
        }
    });

    res.json({
        verified: true,
        confidence: match.similarity,
        threshold: match.threshold,
        student: {
            _id: match.student._id,
            name: match.student.name,
            matric_number: match.student.matric_number,
            department: match.student.department,
            phone_number: match.student.phone_number,
            passportImageUrl: match.student.passportImageUrl
        },
        exam: {
            _id: exam._id,
            course: exam.course,
            hall: exam.hall,
            startsAt: exam.startsAt,
            endsAt: exam.endsAt
        },
        log: log._id,
        metrics: embeddingResult.metrics
    });
});
