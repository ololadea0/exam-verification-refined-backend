import mongoose from "mongoose";

const examSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true
    },
    session: {
        type: String,
        required: true,
        trim: true
    },
    semester: {
        type: String,
        required: true,
        trim: true
    },
    hall: {
        type: String,
        required: true,
        trim: true
    },
    startsAt: {
        type: Date,
        required: true
    },
    endsAt: {
        type: Date,
        required: true
    },
    invigilators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    status: {
        type: String,
        enum: ["scheduled", "active", "completed", "cancelled"],
        default: "scheduled"
    }
}, { timestamps: true });

examSchema.index({ course: 1, startsAt: 1 });
examSchema.index({ startsAt: 1, endsAt: 1 });
examSchema.index({ invigilators: 1 });

export default mongoose.model("Exam", examSchema);
