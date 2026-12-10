
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Talent API",
        status: "Server is running successfully",
        database: "MongoDB Atlas",
        availableRoutes: {
            authentication: "/api/auth",
            users: "/api/users",
            tasks: "/api/tasks"
        }
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);

export default app;

