import Log from "../models/logModel.js";

export const createVerificationLog = async ({
    student,
    exam,
    verificationSession,
    invigilator,
    course,
    matricNumber,
    verified,
    confidence = 0,
    reason,
    deviceInfo = {},
    metadata = {}
}) => {
    return Log.create({
        student: student?._id || student || undefined,
        exam: exam?._id || exam || undefined,
        verificationSession: verificationSession?._id || verificationSession || undefined,
        invigilator: invigilator?._id || invigilator || undefined,
        course: course?._id || course || undefined,
        matric_number: matricNumber || student?.matric_number,
        verified,
        confidence,
        status: verified ? "success" : "failure",
        reason,
        deviceInfo,
        metadata
    });
};

export const getVerificationLogs = (filter = {}) =>
    Log.find(filter)
        .populate("student", "name matric_number department passportImageUrl")
        .populate("exam")
        .populate("course", "code title")
        .populate("invigilator", "name email role")
        .populate("verificationSession")
        .sort({ timestamp: -1, createdAt: -1 });
