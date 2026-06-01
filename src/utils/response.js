/** 
    * @description This file contains the response functions for the API.
    * @returns {Object} The response object.
    * @example
    * // Success response example
    * successResponse({
    *   success: true,
    *   res,
    *   data: { id: 1, name: "Mahmoud Mansi" },
    *   message: "User created successfully",
    *   statusCode: 201,
    * });
*/

export const successResponse = ({res, data, message = "Success ✅", statusCode = 200}) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
}

/**
@description This function is used to send an error response to the client.
@returns {Object} The error response object.
@example
// Error response example
errorResponse({
  res,
  error: new Error("User not found"),
  message: "User not found",
  stack: error.stack,
  statusCode: 404,
});
**/

export const errorResponse = ({ res, error, message, stack, statusCode, code, errorDetails }) => {
    const isError = error instanceof Error;
    const resolvedStatusCode = typeof statusCode === 'number'
        ? statusCode
        : isError && typeof error.cause === 'number'
            ? error.cause
            : 500;

    const errorText = isError
        ? error.message
        : typeof error === 'string'
            ? error
            : undefined;

    const responseMessage = message || errorText || 'Internal server error';
    const payload = {
        success: false,
        message: responseMessage,
        error: errorText || responseMessage,
    };

    if (code) payload.code = code;
    if (errorDetails) payload.errorDetails = errorDetails;
    if (process.env.NODE_ENV === 'development') payload.stack = stack || (isError ? error.stack : undefined);

    return res.status(resolvedStatusCode).json(payload);
}
