import { errorResponse, successResponse } from "../../utils/response.js";
import * as userService from "./user.service.js"

export async function getMyAccount(req, res){
    try {
        const user = await userService.getMyAccount(req.user.id);
        return successResponse({res, message:"User account retrieved successfully",data:user});
    } catch (error) {
        return errorResponse({res, error});
    }
}

export async function logout(req, res){
    try {
        await userService.logout(req.user.id);
        // clear cookie
        res.clearCookie("refreshToken", {
            httpOnly: true,
            sameSite: process.env.MODE_ENV === "production" ? "none" : "strict",
            secure: process.env.MODE_ENV === "production",
        });
        res.clearCookie("accessToken", {
            httpOnly: true,
            sameSite: process.env.MODE_ENV === "production" ? "none" : "strict",
            secure: process.env.MODE_ENV === "production",
        });
        return successResponse({res, message:"User logged out successfully",data:null, statusCode:200});
    } catch (error) {
        return errorResponse({res, error});
    }
}

export async function updateMyAccount(req, res){
    try {
        const user = await userService.updateMyAccount(req.user.id, req.body);
        return successResponse({res, message:"User account updated successfully",data:user});
    } catch (error) {
        return errorResponse({res, error});
    }
}

export async function updateMyPassword(req, res) {
    try { 
        const user = await userService.updateMyPassword(req.user.id, req.body.oldPassword, req.body.newPassword);
        return successResponse({res, message:"User password updated successfully",data:user});
    } catch (error) {
        return errorResponse({res, error});
    }
}

export async function deleteMyAccount(req, res) {
    try { 
        await userService.deleteMyAccount(req.user.id);
        return successResponse({res, message:"User account deleted successfully",data:null});
    } catch (error) {
        return errorResponse({res, error});
    }
}
