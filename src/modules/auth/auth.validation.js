import Joi from "joi";

/* ----------------------------- Reusable Fields ---------------------------- */

const passwordRegex =
  /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@#$&])[a-zA-Z0-9@#$&]{6,}$/;

const stringMessages = (field) => ({
  "string.base": `${field} must be a string`,
  "string.empty": `${field} is required`,
});

const username = Joi.string().min(3).trim().required().messages({
  ...stringMessages("username"),
  "string.min": "username must be at least 3 characters long",
});

const password = Joi.string()
  .trim()
  .pattern(passwordRegex)
  .required()
  .messages({
    ...stringMessages("password"),
    "string.pattern.base":
      "password must be at least 6 characters long and contain at least one letter, one number, and one of @#$&",
  });

const email = Joi.string()
  .email()
  .trim()
  .lowercase()
  .required()
  .messages({
    ...stringMessages("email"),
    "string.email": "email must be a valid email address",
  });

const otp = Joi.string()
  .trim()
  .pattern(/^[0-9]{6}$/)
  .required()
  .messages({
    ...stringMessages("otp"),
    "string.pattern.base": "otp must be a 6-digit number",
  });

const token = (name) =>
  Joi.string()
    .trim()
    .required()
    .messages(stringMessages(name));

/* -------------------------------- Schemas -------------------------------- */

export const registerSchema = Joi.object({
  username,
  email,
  password,
});

export const loginSchema = Joi.object({
  email,
  password,
});

export const emailSchema = Joi.object({
  email,
});

export const otpSchema = Joi.object({
  email,
  otp,
});

export const resetPasswordSchema = Joi.object({
  newPassword: password,
  resetToken: token("resetToken"),
});

export const changePasswordSchema = Joi.object({
  oldPassword: password,
  newPassword: password,
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().trim().optional(),
});

/* ------------------------------- User Schema ------------------------------ */
// update my accoun email or username or both

export const updateMyAccountSchema = Joi.object({
  username: username.optional(),
  email: email.optional(),
}).min(1).messages({
  "object.min": "At least one field must be updated",
});

export const updateMyPasswordSchema = Joi.object({
  oldPassword: password,
  newPassword: password,
});
