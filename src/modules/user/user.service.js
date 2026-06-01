import { TaskModel } from "../../DB/models/task.model.js";
import { UserModel } from "../../DB/models/user.model.js";
import { comparePassword, hashPassword } from "../../utils/crypt.js";

const formatUserReturn = (user) => {
    const formattedUser = {
        id: user._id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
    };    
    return formattedUser;
}
export async function getMyAccount(userId){
    const user = await UserModel.findById(userId);
    return formatUserReturn(user);
}

export async function updateMyAccount(userId, data){
    const user = await UserModel.findById(userId);
    const {username, email} = data;
    if(username) user.username = username;
    if(email && user.email !== email){
        const userExist = await UserModel.findOne({email});
        if(userExist){
            const error = new Error("Email is already exist");
            error.statusCode = 400;
            throw error;
        }
        user.email = email;
    }
    
    const updatedUser = await user.save();
    return formatUserReturn(updatedUser);
}


export async function updateMyPassword(userId, oldPassword, newPassword){
    const user = await UserModel.findById(userId);
    const isMatch = await comparePassword(oldPassword, user.password);
    if (!isMatch) {
        const error = new Error("Invalid old password");
        error.statusCode = 400;
        throw error;
    }
    const hashedPassword = await hashPassword(newPassword);
    user.password = hashedPassword;
    user.otp = null;
    user.resetPassword = null;
    user.credentialsUpdatedAt = new Date();
    
    const updatedUser = await user.save();
    return formatUserReturn(updatedUser);
}

export async function deleteMyAccount(userId){
    await UserModel.findByIdAndDelete(userId);
    await TaskModel.deleteMany({user: userId});
    return true;
}

export async function logout(userId) {
    await UserModel.findByIdAndUpdate(userId, {
        refreshToken: null,
        credentialsUpdatedAt: new Date(),
    });
    return true;
}
