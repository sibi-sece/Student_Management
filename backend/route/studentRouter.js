
import express from "express";

import {
    getAllStudents,
    getStudentById,
    createStudent,
    updateStudentById,
    deleteStudentById,
    registerStudent,
    loginStudent,
    getSessionStatus,
    getProfile,
    logoutStudent
} from "../controller/studentController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddlware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerStudent);
router.post("/login", loginStudent);
router.get("/session", getSessionStatus);

// Protected profile route
router.get("/profile", authMiddleware, getProfile);

router.post("/logout", logoutStudent);

router.get("/", authMiddleware, roleMiddlware("admin", "student"), getAllStudents);
router.get("/:id", authMiddleware, roleMiddlware("admin", "student"), getStudentById);
router.post("/", authMiddleware, roleMiddlware("admin"), createStudent);
router.put("/:id", authMiddleware, roleMiddlware("admin"), updateStudentById);
router.delete("/:id", authMiddleware, roleMiddlware("admin"), deleteStudentById);

export default router;
