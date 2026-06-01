import { errorResponse, successResponse } from "../../utils/response.js";
import * as taskService from "./task.service.js";


//* ✅✅
export const createTask = async (req, res) => {
    try {
        const task = await taskService.createTask({
            ...req.body,
            user: req.user.id
        });

        return successResponse({ res, message: "Task created successfully", data: task });

    } catch (error) {
        return errorResponse({ res, error });
    }
};

export async function updateTask (req, res){
    try {
        const { id } = req.params;
        const updates = req.body;
        const task = await taskService.updateTask({ id, user: req.user.id, updates });
        return successResponse({ res, message: "Task updated successfully", data: task });
    } catch (error) {
        return errorResponse({ res, error });
    }

};
//* ✅✅
export async function getSpecificTask (req, res){
    try {
        const { id } = req.params;
        const task = await taskService.getSpecificTask({ id, user: req.user.id });
        return successResponse({ res, message: "Task retrieved successfully", data: task });
    } catch (error) {
        return errorResponse({ res, error });
    }
};

//* ✅✅
export async function getAllTasks (req, res){
    try {
        const { page, limit, status, priority, tags, search, isDeleted, sortBy, sortOrder } = req.query;
        const data = await taskService.getAllTasks({ 
            user: req.user.id, 
            page: Number(page) || 1, 
            limit: Number(limit) || 10, 
            status,
            priority,
            tags,
            search,
            sortBy,
            sortOrder,
            isDeleted: isDeleted === undefined 
                ? undefined 
                : isDeleted === "true",
        });
        if (data.tasks.length === 0) {
            return successResponse({ res, message: "No tasks found", data });
        }
        return successResponse({ res, message: "Tasks retrieved successfully", data });
    } catch (error) {
        return errorResponse({ res, error });
    }
};

//* ✅✅
export async function getAllUniqueTags(req, res) {
    try {
        const tags = await taskService.getAllUniqueTags({ user: req.user.id });
        return successResponse({ res, message: "All unique tags retrieved successfully", data: tags });
    } catch (error) {
        return errorResponse({ res, error });
    }
}

//* ✅✅
export async function getStats (req, res){
    try {
        const stats = await taskService.getStats({ user: req.user.id });
        return successResponse({ res, message: "Stats retrieved successfully", data: stats });
    } catch (error) {
        return errorResponse({ res, error });
    }
};

//* ✅✅
export async function updateTaskStatus (req, res){
    try {
        const { id } = req.params;
        const { status } = req.body;
        const task = await taskService.updateTaskStatus({ id, user: req.user.id, status });
        return successResponse({ res, message: "Task status updated successfully", data: task });
    } catch (error) {
        return errorResponse({ res, error });
    }
};

//* ✅✅
export async function deleteTask (req, res){
    try {
        const { id } = req.params;
        await taskService.softDeleteTask({ id, user: req.user.id });
        return successResponse({ res, message: "Task deleted successfully" });
    } catch (error) {
        return errorResponse({ res, error });
    }
};

//* ✅✅
export async function restoreTask (req, res){
    try {
        const { id } = req.params;
        await taskService.restoreTask({ id, user: req.user.id });
        return successResponse({ res, message: "Task restored successfully" });
    } catch (error) {
        return errorResponse({ res, error });
    }
}

//* ✅✅
export async function hardDeleteTask (req, res){
    try {
        const { id } = req.params;
        await taskService.hardDeleteTask({ id, user: req.user.id });
        return successResponse({ res, message: "Task hard deleted successfully" });
    } catch (error) {
        return errorResponse({ res, error });
    }
}
//* ✅✅
export async function hardDeleteAllTask(req, res){
    try {
        await taskService.hardDeleteAllDeletedTasks({ user: req.user.id });
        return successResponse({ res, message: "All deleted tasks hard deleted successfully" });
    } catch (error) {
        return errorResponse({ res, error });
    }
}
