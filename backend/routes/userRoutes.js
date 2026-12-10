

import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// GET USER PROFILE
router.get("/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Profile fetched successfully",
        user: req.user
    });
});

// ADMIN ONLY ROUTE
router.get(
    "/admin",
    authMiddleware,
    authorizeRoles("Admin"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome Admin",
            user: req.user
        });
    }
);

// MEMBER ONLY ROUTE
router.get(
    "/member",
    authMiddleware,
    authorizeRoles("Member"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome Member",
            user: req.user
        });
    }
);

// PUT - UPDATE USER (ADMIN ONLY)
router.put(
    "/:id",
    authMiddleware,
    authorizeRoles("Admin"),
    async (req, res) => {
        try {
            const { name, email, role } = req.body;

            const updatedUser = await User.findByIdAndUpdate(
                req.params.id,
                { name, email, role },
                {
                    new: true,
                    runValidators: true
                }
            ).select("-password");

            if (!updatedUser) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            res.status(200).json({
                message: "User updated successfully",
                user: updatedUser
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

export default router;
