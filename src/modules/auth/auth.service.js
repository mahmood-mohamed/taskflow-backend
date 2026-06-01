import { UserModel } from "../../DB/models/user.model.js";
import { sendOtpEmail } from "../../utils/email/sendEmail.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../../utils/jwt.js";
import { generateOtp } from "../../utils/otp.js";
import { errorResponse, successResponse } from "../../utils/response.js";
import { comparePassword, hashPassword } from './../../utils/crypt.js';
import crypto from "crypto";

export async function register(req, res) {
    try {
        const { username, email, password } = req.body;
        const userExists = await UserModel.findOne({ email });
        if (userExists) {
            return errorResponse({ res, message: "Email already in use", statusCode: 400 });
        }
        const hashedPassword = await hashPassword(password);
        await UserModel.create({ username, email, password: hashedPassword });
        return successResponse({ res, message: "User created successfully", statusCode: 201 });
    } catch (error) {
        return errorResponse({ res, error: error.message });
    }
}

export async function login(req, res) {
    try {
        const { email, password } = req.body;
        const user = await UserModel.findOne({ email });
        if (!user) {
            return errorResponse({
                res,
                message: "Invalid email or password",
                statusCode: 401
            });
        }
        const isMatch = await comparePassword(password, user.password);
        if (!isMatch) {
            return errorResponse({
                res,
                message: "Invalid email or password",
                statusCode: 401
            });
        }
        const accessToken = generateAccessToken({ id: user._id, email: user.email, username: user.username });
        const refreshToken = generateRefreshToken({ id: user._id, email: user.email, username: user.username });
        user.refreshToken = refreshToken;
        user.otp = null;
        user.resetPassword = null;
        await user.save();

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            sameSite: process.env.MODE_ENV === "production" ? "none" : "strict",
            secure: process.env.MODE_ENV === "production",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return successResponse({
            res,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                },
                accessToken,
            },
            message: "User logged in successfully",
            statusCode: 200,
        });
    } catch (error) {
        return errorResponse({
            res,
            error: error.message,
            message: "Internal server error",
            statusCode: 500
        });
    }
}

export async function forgotPassword(req, res) {
    try {
        const { email } = req.body;
        const user = await UserModel.findOne({ email });
        if (!user) {
            return errorResponse({ res, message: "User with this email does not exist", statusCode: 404 });
        }
        const now = new Date();
        const { otp, otpExpiresAt } = generateOtp({ expirationTime: 5 });
        user.otp = {
            code: otp,
            expiresAt: otpExpiresAt,
            lastSentAt: now,
            attempts: 0,
        };
        await user.save();

        await sendOtpEmail({ to: email, otp, otpExpiration: 5 });
        return successResponse({ res, message: "OTP sent successfully" });
    } catch (error) {
        return errorResponse({ res, error: error.message, stack: error.stack });
    }
}

export async function verifyOtp(req, res) {
    const { email, otp } = req.body;
    try {
        const user = await UserModel.findOne({ email });
        if (!user) {
            return errorResponse({ res, message: "User with this email does not exist", statusCode: 404 });
        }
        const now = new Date();
        if (!user.otp?.code || user.otp?.expiresAt < now) {
            return errorResponse({ res, message: "Invalid or expired OTP", statusCode: 400 });
        }
        if (user.otp.attempts >= 5) {
            return errorResponse({ res, message: "Too many failed OTP attempts. Please request a new OTP.", statusCode: 429 });
        }
        if (user.otp?.code !== otp) {
            user.otp.attempts += 1;
            await user.save();
            return errorResponse({ res, message: "Invalid OTP", statusCode: 400 });
        }
        // create reset token
        const resetToken = crypto.randomBytes(32).toString("hex");
        // hash the reset token before saving to DB for security
        const hashedResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
        user.otp.attempts = 0;
        user.otp = null;
        user.resetPassword.token = hashedResetToken;
        user.resetPassword.expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await user.save();

        return successResponse({ res, message: "OTP verified successfully", data: { resetToken } });
    } catch (error) {
        return errorResponse({ res, error: error.message });
    }

}

export async function resendOtp(req, res) {
    const { email } = req.body;
    try {
        const user = await UserModel.findOne({ email });
        if (!user) {
            return errorResponse({ res, message: "User with this email does not exist", statusCode: 404 });
        }
        // ⛔ COOL DOWN CHECK 
        const oneMinute = 60 * 1000; // 1 minute
        const now = Date.now();

        if (user.otp?.lastSentAt) {
            const diff = now - new Date(user.otp.lastSentAt).getTime();
            if (diff < oneMinute) {
                const remaining = Math.ceil((oneMinute - diff) / 1000);
                return errorResponse({
                    res,
                    message: `Please wait ${remaining}s before requesting another OTP`,
                    statusCode: 429
                });
            }
        }

        const { otp, otpExpiresAt } = generateOtp({ expirationTime: 5 });
        user.otp = {
            code: otp,
            expiresAt: otpExpiresAt,
            lastSentAt: new Date(),
            attempts: 0,
        };
        await user.save();
        await sendOtpEmail({ to: email, otp, otpExpiration: 5 });
        return successResponse({ res, message: "OTP sent successfully" });
    } catch (error) {
        return errorResponse({ res, error: error.message });
    }
}

export async function resetPassword(req, res) {
    const { resetToken, newPassword } = req.body;
    try {
        const hashedResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
        const user = await UserModel.findOne({
            "resetPassword.token": hashedResetToken,
            "resetPassword.expiresAt": { $gt: new Date() }
        });
        if (!user) {
            return errorResponse({ res, message: "Invalid or expired reset token, please try again or go back to forgot password", statusCode: 400 });
        }
        const hashedPassword = await hashPassword(newPassword);
        user.password = hashedPassword;
        user.resetPassword = null;
        user.otp = null;
        user.credentialsUpdatedAt = new Date();

        await user.save();

        return successResponse({ res, message: "Password reset successfully" });
    } catch (error) {
        return errorResponse({ res, error: error.message });
    }
}

export async function refreshToken(req, res) {
    try {
        const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
        if (!refreshToken) {
            return errorResponse({ res, message: "Refresh token is required", statusCode: 400 });
        }

        // Verify JWT validity
        try {
            verifyRefreshToken(refreshToken);
        } catch (error) {
            return errorResponse({ res, message: "Invalid or expired refresh token", statusCode: 401 });
        }

        const user = await UserModel.findOne({ refreshToken });
        if (!user) {
            return errorResponse({ res, message: "Invalid refresh token", statusCode: 401 });
        }

        const accessToken = generateAccessToken({ id: user._id, email: user.email, username: user.username });
        return successResponse({ res, data: { accessToken }, message: "Token refreshed successfully", statusCode: 200 });
    } catch (error) {
        return errorResponse({ res, error: error.message });
    }
}
