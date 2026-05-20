import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    staffId: {
        type: String,
        trim: true,
        sparse: true
    },
    role: {
        type: String,
        enum: ["admin", "invigilator", "student"],
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student"
    },
    active: {
        type: Boolean,
        default: true
    },
    mustChangePassword: {
        type: Boolean,
        default: true
    },
    passwordChangedAt: {
        type: Date
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }
}, { timestamps: true });

userSchema.index({ role: 1 });
userSchema.index({ student: 1 });
userSchema.index({ staffId: 1 });

export default mongoose.model("User", userSchema);
