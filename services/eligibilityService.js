import CourseRegistration from "../models/courseRegistrationModel.js";
import Exam from "../models/examModel.js";
import Log from "../models/logModel.js";
import Student from "../models/studentModel.js";
import VerificationSession from "../models/verificationSessionModel.js";

export const getActiveVerificationContext = async ({
    examId,
    verificationSessionId,
    invigilatorId
}) => {
    const now = new Date();

    const exam = await Exam.findById(examId).populate("course");

    if (!exam)
    {
        throw Object.assign(new Error("Exam not found"), { statusCode: 404 });
    }

    const invigilatorAllowed =
        exam.invigilators.some((id) => id.toString() === invigilatorId.toString()) ||
        exam.course?.invigilators?.some((id) => id.toString() === invigilatorId.toString());

    if (!invigilatorAllowed)
    {
        throw Object.assign(new Error("Invigilator is not assigned to this exam"), { statusCode: 403 });
    }

    if (exam.startsAt > now || exam.endsAt < now || exam.status === "cancelled")
    {
        throw Object.assign(new Error("Exam session is not currently active"), { statusCode: 409 });
    }

    const session = verificationSessionId
        ? await VerificationSession.findOne({
            _id: verificationSessionId,
            exam: exam._id,
            status: "active"
        })
        : await VerificationSession.findOne({
            exam: exam._id,
            invigilator: invigilatorId,
            status: "active"
        });

    if (!session)
    {
        throw Object.assign(new Error("No active verification session found"), { statusCode: 409 });
    }

    return { exam, session };
};

export const assertStudentExamEligibility = async ({ student, exam }) => {
    if (!student)
    {
        throw Object.assign(new Error("Student not found"), { statusCode: 404 });
    }

    const registration = await CourseRegistration.findOne({
        student: student._id,
        course: exam.course._id || exam.course,
        session: exam.session,
        semester: exam.semester,
        status: "registered"
    });

    if (!registration)
    {
        throw Object.assign(new Error("Student is not registered for this course"), { statusCode: 403 });
    }

    const existingSuccess = await Log.findOne({
        student: student._id,
        exam: exam._id,
        verified: true
    });

    if (existingSuccess)
    {
        throw Object.assign(new Error("Student already verified for this exam"), { statusCode: 409 });
    }

    return registration;
};

export const findStudentForEligibility = async ({ studentId, matricNumber }) => {
    if (studentId)
    {
        return Student.findById(studentId);
    }

    if (matricNumber)
    {
        return Student.findOne({ matric_number: matricNumber.trim() });
    }

    return null;
};
