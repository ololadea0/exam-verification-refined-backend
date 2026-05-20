import mongoose from "mongoose";

const courseSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
        uppercase: true,
        trim: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    department: {
        type: String,
        required: true,
        trim: true
    },
    semester: {
        type: String,
        required: true,
        trim: true
    },
    session: {
        type: String,
        required: true,
        trim: true
    },
    level: {
        type: String,
        trim: true
    },
    invigilators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    active: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });

courseSchema.index({ code: 1, session: 1, semester: 1 }, { unique: true });
courseSchema.index({ invigilators: 1 });

export default mongoose.model("Course", courseSchema);
