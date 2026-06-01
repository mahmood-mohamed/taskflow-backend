
export function generateOtp({ expirationTime = 5 } = {}) {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  const expiresInMs = expirationTime * 60 * 1000; // minutes → ms
  const otpExpiresAt = new Date(Date.now() + expiresInMs);

  return { 
    otp, 
    otpExpiresAt,   
  };
}
