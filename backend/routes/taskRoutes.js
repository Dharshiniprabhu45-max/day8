
import express from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";

const router = express.Router();

const validStatuses = ["Pending", "In Progress", "Completed"];
const validPriorities = ["Low", "Medium", "High"];

// TEST 1: Create a task
router.post("/", async (req, res) => {
    try {
        const { title, description, status, priority } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Title is required"
            });
        }

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        if (priority && !validPriorities.includes(priority)) {
            return res.status(400).json({
                message: "Invalid priority"
            });
        }

        const task = await Task.create({
            title,
            description,
            status,
            priority
        });

        res.status(201).json(task);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// TEST 2: Get all tasks and TEST 8: Filter by status
router.get("/", async (req, res) => {
    try {
        const filter = {};

        if (req.query.status) {
            filter.status = req.query.status;
        }

        const tasks = await Task.find(filter);

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Validate task ID
const validateId = (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            message: "Invalid task ID"
        });
    }

    next();
};

// TEST 3, 4 and 12: Get task by ID
router.get("/:id", validateId, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(task);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// TEST 9 and 10: Update task
router.put("/:id", validateId, async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "status",
            "priority"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields provided"
            });
        }

        if (
            updates.status &&
            !validStatuses.includes(updates.status)
        ) {
            return res.status(400).json({
                message: "Invalid status"
            });
        }

        if (
            updates.priority &&
            !validPriorities.includes(updates.priority)
        ) {
            return res.status(400).json({
                message: "Invalid priority"
            });
        }

        const task = await Task.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json(task);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// TEST 11: Delete task
router.delete("/:id", validateId, async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
