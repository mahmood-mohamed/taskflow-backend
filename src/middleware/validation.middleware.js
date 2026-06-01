import { errorResponse } from "../utils/response.js";

export function validateRequest(schema) {
    return (req, res, next) => {
        const dataToValidate = { ...req.body, ...req.query, ...req.params };
        const { error } = schema.validate(dataToValidate, { abortEarly: false });
        if (error) {
            const errorDetails = error.details.map(detail => detail.message);
            return errorResponse({ res, error: error, errorDetails, message: "Validation error", statusCode: 400 });
        }
        next();
    };
}
