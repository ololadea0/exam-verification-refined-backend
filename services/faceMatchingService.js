import Student from "../models/studentModel.js";
import { cosineSimilarity } from "../utils/math.js";
import { decryptEmbedding } from "./encryptionService.js";

const DEFAULT_THRESHOLD = Number(process.env.FACE_MATCH_THRESHOLD || 0.65);

const hasValidIv = (iv) =>
    typeof iv === "string" &&
    iv.length === 32 &&
    /^[0-9a-fA-F]+$/.test(iv);

export const compareEmbeddings = (storedEmbedding, liveEmbedding) => {
    if (
        !Array.isArray(storedEmbedding) ||
        !Array.isArray(liveEmbedding) ||
        storedEmbedding.length !== liveEmbedding.length
    )
    {
        return 0;
    }

    return cosineSimilarity(storedEmbedding, liveEmbedding);
};

export const getStoredStudentEmbedding = (student) => {
    if (!student?.embedding || !hasValidIv(student.iv))
    {
        throw new Error("Student biometric data is missing or invalid");
    }

    return decryptEmbedding(student.embedding, student.iv);
};

export const matchStudentFace = (student, liveEmbedding, threshold = DEFAULT_THRESHOLD) => {
    const storedEmbedding = getStoredStudentEmbedding(student);
    const similarity = compareEmbeddings(storedEmbedding, liveEmbedding);

    return {
        matched: similarity >= threshold,
        similarity,
        threshold,
        student
    };
};

export const findBestStudentMatch = async (
    liveEmbedding,
    {
        threshold = DEFAULT_THRESHOLD,
        excludeStudentId = null
    } = {}
) => {
    const students = await Student.find({}, "name matric_number department phone_number embedding iv passportImageUrl");
    let best = null;

    for (const student of students)
    {
        if (
            excludeStudentId &&
            student._id.toString() === excludeStudentId.toString()
        )
        {
            continue;
        }

        try
        {
            const storedEmbedding = getStoredStudentEmbedding(student);
            const similarity = compareEmbeddings(storedEmbedding, liveEmbedding);

            if (!best || similarity > best.similarity)
            {
                best = { student, similarity };
            }
        } catch
        {
            continue;
        }
    }

    return best && best.similarity >= threshold
        ? {
            ...best,
            matched: true,
            threshold
        }
        : {
            student: best?.student || null,
            similarity: best?.similarity || 0,
            matched: false,
            threshold
        };
};
