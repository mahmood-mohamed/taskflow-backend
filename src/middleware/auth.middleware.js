import jwt from "jsonwebtoken";
import { UserModel } from "../DB/models/user.model.js";
import { errorResponse } from "../utils/response.js";
import { verifyAccessToken } from "../utils/jwt.js";

export const protect = async (req, res, next) => {
    try {
        let token = req.headers.authorization || req.headers.Authorization || req.cookies?.accessToken;

        // 1. check token exists
        if (!token) {
            return errorResponse({
                res,
                message: "No token provided",
                statusCode: 401,
            });
        }

        // 2. extract token if it has Bearer prefix
        if (token.toLowerCase().startsWith("bearer ")) {
            token = token.split(" ")[1];
        }

        // 3. verify token
        const decoded = verifyAccessToken(token);

        // 4. check user exists
        const user = await UserModel.findById(decoded.id);

        if (!user) {
            return errorResponse({
                res,
                message: "User not found",
                statusCode: 401,
            });
        }

        // 5. check user changed credentials after token issued
        if (user.credentialsUpdatedAt) {
            const credentialsUpdatedAt = new Date(user.credentialsUpdatedAt).getTime();
            const tokenIssuedAt = decoded.iat * 1000; // convert to ms

            if (credentialsUpdatedAt > tokenIssuedAt) {
                return errorResponse({
                    res,
                    message: "Token is invalid due to recent credential change. Please login again.",
                    statusCode: 401,
                });
            }
        }

        // 6. attach user
        const userDate = user.toObject();
        req.user = {
            id: userDate._id,
            email: userDate.email,
            username: userDate.username,
        };

        next();
    } catch (error) {
        // Token expired
        if (error.name === "TokenExpiredError") {
            return errorResponse({
                res,
                message: "Token expired",
                code: "TOKEN_EXPIRED",
                statusCode: 401,
            });
        }

        // Invalid token (tampered / wrong)
        if (error.name === "JsonWebTokenError") {
            return errorResponse({
                res,
                message: "Invalid token",
                code: "INVALID_TOKEN",
                statusCode: 401,
            });
        }

        return errorResponse({
            res,
            message: "Authentication failed",
            code: "AUTH_ERROR",
            statusCode: 401,
        });
    }
};
