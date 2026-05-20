import { decrypt, encrypt } from "../utils/encryption.js";

export const encryptEmbedding = (embedding) =>
    encrypt(JSON.stringify(embedding));

export const decryptEmbedding = (encryptedEmbedding, iv) =>
    JSON.parse(decrypt(encryptedEmbedding, iv));
