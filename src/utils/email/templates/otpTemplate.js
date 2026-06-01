
export function otpEmailTemplate({ otp, otpExpiration }) {
    const year = new Date().getFullYear();
    return `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
            <title>Reset Your Password</title>
        </head>
        <body style="margin:0; padding:0; background-color:#f4f4f4; font-family:Arial, sans-serif;">

        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff;">
            <tr>
            <td align="center">

                <!-- Container -->
                <table width="100%" max-width="500px" cellpadding="0" cellspacing="0"
                style="background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 8px 20px rgba(0,0,0,0.05);">

                <!-- Header -->
                <tr>
                    <td style="background:#4f46e5; padding:20px; text-align:center; color:#ffffff; font-size:22px; font-weight:bold;">
                    📝 TaskFlow
                    </td>
                </tr>

                <!-- Body -->
                <tr>
                    <td style="padding:30px; text-align:center; color:#333;">
                    
                    <h2 style="margin-bottom:10px;">Reset Your Password</h2>
                    
                    <p style="font-size:14px; color:#666; margin-bottom:20px;">
                        You requested to reset your password. Use the code below to continue:
                    </p>

                    <!-- OTP -->
                    <div style="font-size:30px; font-weight:bold; letter-spacing:8px; background:#f3f4f6; padding:15px 25px; display:inline-block; border-radius:10px; margin-bottom:20px;">
                        ${otp}
                    </div>

                    <p style="font-size:13px; color:#999;">
                        This code will expire in <strong>${otpExpiration}</strong> minutes.
                    </p>

                    <p style="font-size:13px; color:#999; margin-top:15px;">
                        If you didn’t request this, please ignore this email.
                    </p>

                    </td>
                </tr>

                <!-- Footer -->
                <tr>
                    <td style="padding:15px 15px 5px 15px; text-align:center; font-size:12px; color:#aaa;">
                    © ${year} TaskFlow - All rights reserved
                    </td>
                </tr>

                </table>

            </td>
            </tr>
            <p style="font-size:10px; color:#aaa;" align="center">
                Made with ❤️ by Mahmoud Mohamed 
            </p>
        </table>

        </body>
        </html>
    `;
}
