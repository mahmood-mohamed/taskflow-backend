import { Router } from "express";
import { protect } from "../../middleware/auth.middleware.js";
import * as validation from "./task.validation.js";
import * as taskController from "./task.controller.js"
import { validateRequest } from '../../middleware/validation.middleware.js';

const tasksRouter = Router();
tasksRouter.use(protect); // apply protect middleware to all routes in this router

tasksRouter.route("/")
    .get(validateRequest(validation.getAllTasksSchema), taskController.getAllTasks)
    .post(validateRequest(validation.createTaskSchema), taskController.createTask);

tasksRouter.route("/tags")
    .get(taskController.getAllUniqueTags);

tasksRouter.route("/stats")
    .get(taskController.getStats);

tasksRouter.route("/:id")
    .get(validateRequest(validation.taskIdSchema), taskController.getSpecificTask)   
    .patch(validateRequest( validation.updateTaskSchema), taskController.updateTask)

tasksRouter.route("/:id/status")
    .patch(validateRequest(validation.updateTaskStatusSchema), taskController.updateTaskStatus);

//* 🧹 Soft and hard delete(All) & Restore
tasksRouter.route("/:id/soft-delete")
    .delete(validateRequest(validation.taskIdSchema), taskController.deleteTask);

tasksRouter.route("/:id/restore")
    .patch(validateRequest(validation.taskIdSchema), taskController.restoreTask);

tasksRouter.route("/:id/hard-delete")
    .delete(validateRequest(validation.taskIdSchema), taskController.hardDeleteTask);
    
tasksRouter.route("/hard-delete-all")
    .delete(taskController.hardDeleteAllTask);



export default tasksRouter;
