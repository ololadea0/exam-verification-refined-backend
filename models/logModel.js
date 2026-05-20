import mongoose from "mongoose";

const logsSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: false,
    },
    exam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Exam',
    },
    verificationSession: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'VerificationSession',
    },
    invigilator: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['success', 'failure', 'rejected'],
        required: true,
    },
    matric_number: {
        type: String,
        required: false,
    },
    verified: {
        type: Boolean,
        required: true,
    },
    confidence: {
        type: Number,
        default: 0,
    },
    reason: {
        type: String,
    },
    deviceInfo: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
}, { timestamps: true });

logsSchema.index({ timestamp: -1, createdAt: -1 });
logsSchema.index({ matric_number: 1 });
logsSchema.index({ student: 1 });
logsSchema.index(
    { student: 1, exam: 1, verified: 1 },
    {
        unique: true,
        partialFilterExpression: { verified: true, exam: { $exists: true } }
    }
);
logsSchema.index({ exam: 1, verificationSession: 1 });

export default mongoose.model('Log', logsSchema);
