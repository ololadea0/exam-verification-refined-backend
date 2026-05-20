import {
    getBestPythonEmbedding,
    getPythonEmbedding
} from "./pythonService.js";

export const generateVerificationEmbedding = async (image) => {
    const result = await getPythonEmbedding(image);

    if (!Array.isArray(result?.embedding) || result.embedding.length === 0)
    {
        throw new Error("Face embedding generation failed");
    }

    return result;
};

export const generateEnrollmentEmbedding = async (images) => {
    const result = await getBestPythonEmbedding(images);

    if (!Array.isArray(result?.embedding) || result.embedding.length === 0)
    {
        throw new Error("Face enrollment embedding generation failed");
    }

    return result;
};
