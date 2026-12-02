
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// ========================================
// GET USER PROFILE
// Any logged-in user can access
// ========================================

router.get("/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "Profile fetched successfully",
        user: req.user
    });
});

// ========================================
// ADMIN ONLY ROUTE
// ========================================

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

// ========================================
// MEMBER ONLY ROUTE
// ========================================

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

export default router;
