import Joi from "joi"
import { priorityEnum, statusEnum } from "../../utils/enum/index.js";

export const createTaskSchema = Joi.object({
    title: Joi.string().min(3).max(100).trim().required().messages({
        "string.base": "title must be a string",
        "string.empty": "title is required",
        "string.min": "title must be at least 3 characters long",
        "string.max": "title must be at most 100 characters long"
    }),

    description: Joi.string().min(3).trim().allow("").max(500).optional().messages({
        "string.base": "description must be a string",
        "string.min": "description must be at least 3 characters long",
        "string.max": "description must be at most 500 characters long"
    }),

    priority: Joi.string()
        .valid(...Object.values(priorityEnum))
        .default(priorityEnum.low)
        .messages({
            "string.base": "priority must be a string",
            "any.only": `priority must be one of the following values: ${Object.values(priorityEnum).join(", ")}`
        }),

    tags: Joi.array()
        .items(Joi.string().trim().lowercase())
        .default([])
        .messages({
            "array.base": "tags must be an array of strings",
            "string.base": "each tag must be a string"
        }),

    dueDate: Joi.date()
        .iso()
        .custom((value, helpers) => {
            const inputDate = new Date(value);
            const today = new Date();

            today.setHours(0, 0, 0, 0);
            inputDate.setHours(0, 0, 0, 0);

            if (inputDate < today) {
                return helpers.message("dueDate cannot be in the past");
            }

            return value;
        })
        .optional()
        .allow(null, "")
        .messages({
            "date.base": "dueDate must be a valid date",
        }),
});

export const taskIdSchema = Joi.object({
    id: Joi.string()
        .hex()
        .length(24)
        .required()
        .messages({
            "string.hex": "Invalid ID format",
            "string.length": "ID must be 24 characters long",
            "any.required": "Task ID is required"
        })
});

const updateTaskBody = createTaskSchema.fork(
    ["title", "description", "priority", "tags", "dueDate"],
    (schema) => schema.optional()
)
.min(1);

export const updateTaskSchema = updateTaskBody.concat(taskIdSchema);


const updateTaskStatusBody = Joi.object({
    status: Joi.string().valid(...Object.values(statusEnum)).required().messages({
        "string.base": "status must be a string",   
        "any.only": `status must be one of the following values: ${Object.values(statusEnum).join(", ")}`,
        "any.required": "status is required"
    })
});
export const updateTaskStatusSchema = updateTaskStatusBody.concat(taskIdSchema);


export const getAllTasksSchema = Joi.object({
    page: Joi.number().integer().min(1).optional(),
    limit: Joi.number().integer().min(1).max(50).optional(),
    status: Joi.string().valid(...Object.values(statusEnum)).optional(),
    priority: Joi.string().valid(...Object.values(priorityEnum)).optional(),
    search: Joi.string().allow("").optional(),
    tags: Joi.string().optional(), 
    isDeleted: Joi.boolean().optional(),
    sortBy: Joi.string().valid("createdAt", "dueDate", "priority", "status").optional(),
    sortOrder: Joi.string().valid("asc", "desc").optional()
});

