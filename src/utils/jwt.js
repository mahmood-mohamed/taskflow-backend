import jwt from "jsonwebtoken";


export function generateAccessToken(payload) {
    return jwt.sign(payload, process.env.ACCESS_SECRET, { expiresIn: "1h" });
};

export function generateRefreshToken(payload) {
    return jwt.sign(payload, process.env.REFRESH_SECRET, { expiresIn: "7d" });
};

export function verifyAccessToken(token) {
    return jwt.verify(token, process.env.ACCESS_SECRET);

};

export function verifyRefreshToken(token) {
    return jwt.verify(token, process.env.REFRESH_SECRET);
};
