import nodemailer from "nodemailer";
import { errorResponse } from "../response.js";
import { otpEmailTemplate } from "./templates/otpTemplate.js";

async function sendEmail({ to, subject, html }) {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
        },
    });
    const mailOptions = {
        from: `TaskFlow <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    };
    return await transporter.sendMail(mailOptions);
}

export async function sendOtpEmail({ to, otp, otpExpiration }) {
    try {
        const subject = "Your OTP for TaskFlow";

        const html = otpEmailTemplate({
            otp,
            otpExpiration
        });

        return await sendEmail({ to, subject, html });

    } catch (error) {
        console.error("Error sending OTP email:", error);
        return errorResponse({ 
            error: error.message,
            message: "Failed to send OTP email", 
        });
    }
}
