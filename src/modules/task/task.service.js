import { TaskModel } from "../../DB/models/task.model.js";

//* ✅✅
export const createTask = async (data) => {
    const task = await TaskModel.create(data);
    return task;
};

//* ✅✅
export async function getSpecificTask({ id, user }) {
    const task = await TaskModel.findOne({ _id: id, user, isDeleted: false });
    if (!task) {
        const error = new Error("Task not found or already deleted");
        error.cause = 404;
        throw error;
    }
    return task;
};

export async function getAllTasks({ 
    user, page = 1, limit = 10, 
    status, priority, search, tags, isDeleted,
    sortBy = "createdAt", sortOrder = "desc" 
}) {
    const pageNumber = Math.max(1, page); // page must be at least 1
    const limitNumber = Math.min(50, Math.max(1, limit)); // limit between 1 and 50 (default 10);
    const skip = (pageNumber - 1) * limitNumber;
    
    // build filter dynamically
    const filter = { user };

    if (typeof isDeleted === "boolean") {
        filter.isDeleted = isDeleted;
    }

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (tags) {
        const tagsArray = tags.split(",").map(tag => tag.trim().toLowerCase());
        filter.tags = { $in: tagsArray };
    }

    if (search) {
        filter.$text = { $search: search };
    }

    let query;
    if (search) {
        query = TaskModel.find(filter)
            .select({ score: { $meta: "textScore" } })
            .sort({ score: { $meta: "textScore" } });
    } else if (sortBy === "priority") {
        query = TaskModel.aggregate([
            { $match: filter },
            {
                $addFields: {
                    priorityRank: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$priority", "high"] }, then: 3 },
                                { case: { $eq: ["$priority", "medium"] }, then: 2 },
                                { case: { $eq: ["$priority", "low"] }, then: 1 }
                            ],
                            default: 0
                        }
                    }
                }
            },
            { $sort: { priorityRank: sortOrder === "asc" ? 1 : -1, createdAt: -1 } }
        ]);
    } else if (sortBy === "status") {
        query = TaskModel.aggregate([
            { $match: filter },
            {
                $addFields: {
                    statusRank: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$status", "done"] }, then: 3 },
                                { case: { $eq: ["$status", "in-progress"] }, then: 2 },
                                { case: { $eq: ["$status", "todo"] }, then: 1 }
                            ],
                            default: 0
                        }
                    }
                }
            },
            { $sort: { statusRank: sortOrder === "asc" ? 1 : -1, createdAt: -1 } }
        ]);
    } else {
        const allowedSortFields = ["createdAt", "dueDate"];
        const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
        const sort = {
            [sortField]: sortOrder === "asc" ? 1 : -1
        };
        query = TaskModel.find(filter).sort(sort);
    }

    const isAggregate = (sortBy === "priority" || sortBy === "status") && !search;
    const tasksPromise = isAggregate 
        ? query.skip(skip).limit(limitNumber) 
        : query.skip(skip).limit(limitNumber).lean();

    const [tasks, total] = await Promise.all([
        tasksPromise,
        TaskModel.countDocuments(filter)
    ]);

    return {
        tasks,
        pagination: {
            total,
            page: pageNumber,
            limit: limitNumber,
            totalPages: Math.ceil(total / limitNumber),
            hasNextPage: pageNumber * limitNumber < total,
            hasPrevPage: pageNumber > 1
        }
    };
};

export async function getAllUniqueTags({ user }) {
    const tags = await TaskModel.distinct("tags", { user, isDeleted: false });
    return tags;
}

//* ✅✅
export async function getStats({ user }) {
    const stats = await TaskModel.aggregate([
        { $match: { user: user, isDeleted: false } },
        {
            $group: {
                _id: "$status",
                count: { $sum: 1 }
            }
        }
    ]);

    const formatted = {
        todo: 0,
        "in-progress": 0,
        done: 0
    };

    stats.forEach(stat => {
        formatted[stat._id] = stat.count;
    });

    const total = stats.reduce((sum, s) => sum + s.count, 0);
    const completed = formatted.done;
    const pending = total - completed;

    return {
        ...formatted,
        total,
        completed,
        pending
    };
}

//* ✅✅
export async function updateTask({ id, user, updates }) {
    const task = await TaskModel.findOneAndUpdate(
        { _id: id, user, isDeleted: false },
        updates,
        { new: true }
    );
    if (!task) {
        const error = new Error("Task not found or already deleted");
        error.cause = 404;
        throw error;
    }
    return task;
};
//* ✅✅
export async function updateTaskStatus({ id, user, status }) {
    const task = await TaskModel.findOneAndUpdate(
        { _id: id, user, isDeleted: false },
        { status },
        { new: true }
    );
    if (!task) {
        const error = new Error("Task not found or already deleted");
        error.cause = 404;
        throw error;
    }
    return task;
}

//* ✅✅
export async function softDeleteTask({ id, user }) {
    const task = await TaskModel.findOneAndUpdate(
        { _id: id, user, isDeleted: false },
        { isDeleted: true },
        { new: true }
    )
    if (!task) {
        const error = new Error("Task not found or already deleted");
        error.cause = 404;
        throw error;
    }
    return;
};

//* ✅✅
export async function restoreTask({ id, user }) {
    const task = await TaskModel.findOneAndUpdate(
        { _id: id, user, isDeleted: true },
        { isDeleted: false },
        { new: true }
    )
    if (!task) {
        const error = new Error("Task not found or not deleted");
        error.cause = 404;
        throw error;
    }
    return;
};

//* ✅✅
export async function hardDeleteTask({ id, user }) {
    const task = await TaskModel.findOneAndDelete({ _id: id, user, isDeleted: true });
    if (!task) {
        const error = new Error("Task not found");
        error.cause = 404;
        throw error;
    }
    return;
}
//* ✅✅
export async function hardDeleteAllDeletedTasks({ user }) {
    await TaskModel.deleteMany({ user, isDeleted: true });
    return;
}
