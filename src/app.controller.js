import express from 'express';
import checkDBConnection from "./DB/connection.db.js";
import authRouter from "./modules/auth/auth.controller.js";
import userRouter from './modules/user/user.routes.js';
import tasksRouter from './modules/task/task.routes.js';
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
dotenv.config();

export default function bootstrap() {
    const app = express();

    app.use(cors({
        origin: process.env.CLIENT_URL,
        credentials: true,
    }));
    app.use(express.json());
    app.use(cookieParser());

    checkDBConnection()

    app.use("/api/auth", authRouter);
    app.use("/api/users", userRouter);
    app.use("/api/tasks", tasksRouter);

    app.use((req, res, next) => {
        return res.status(404).json({ message: "Route not found ❌" });
    });

    app.listen(process.env.PORT || 5000);
}
