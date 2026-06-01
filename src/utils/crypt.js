import bcrypt from "bcrypt";


export const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(Number(process.env.SALT_ROUNDS) || 10);
    return await bcrypt.hash(password, salt);
}

export const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
}
