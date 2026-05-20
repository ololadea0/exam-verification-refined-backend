import mongoose from "mongoose";

const verificationSessionSchema = new mongoose.Schema({
    exam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Exam",
        required: true
    },
    invigilator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    deviceInfo: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    startedAt: {
        type: Date,
        default: Date.now
    },
    endedAt: {
        type: Date
    },
    status: {
        type: String,
        enum: ["active", "ended"],
        default: "active"
    }
}, { timestamps: true });

verificationSessionSchema.index({ exam: 1, status: 1 });
verificationSessionSchema.index({ invigilator: 1, status: 1 });

export default mongoose.model("VerificationSession", verificationSessionSchema);
