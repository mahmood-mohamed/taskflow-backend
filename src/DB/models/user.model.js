import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minLength: 3,
    },
    password: {
        type: String,
        required: true,
        minLength: 6,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    },
    refreshToken: {
        type: String,
        default: null,
    },
    otp: {
        code: {
            type: String,
            default: null,
        },
        expiresAt: {
            type: Date,
            default: null,
        },
        lastSentAt: {
            type: Date,
            default: null,
        },
        attempts: {
            type: Number,
            default: 0,
        }
    },
    resetPassword: {
        token: {
            type: String,
            default: null,
        },
        expiresAt: {
            type: Date,
            default: null,
        }
    },
    credentialsUpdatedAt: {
        type: Date,
        default: null,
    }
}, {
    timestamps: true
});

export const UserModel = mongoose.model("User", userSchema);
