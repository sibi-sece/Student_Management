
import express from "express";

import {
    getAllStudents,
    createStudent,
    updateStudentById,
    deleteStudentById,
    registerStudent,
    loginStudent,
    getProfile,
    logoutStudent
} from "../controller/studentController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddlware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerStudent);
router.post("/login", loginStudent);

// Protected profile route
// router.get("/profile", authMiddleware, getProfile);

// // Protected student routes
// router.get("/", authMiddleware, roleMiddlware("admin", "student"), getAllStudents);

// router.post("/", authMiddleware, roleMiddlware("admin"), createStudent);

// router.put("/:id", authMiddleware, roleMiddlware("admin"), updateStudentById);

// router.delete("/:id", authMiddleware, roleMiddlware("admin"), deleteStudentById);
router.post("/logout", logoutStudent);

router.post("/", createStudent);
router.get("/", authMiddleware, roleMiddlware("admin", "student"), getAllStudents);
router.put("/:id", updateStudentById);
router.delete("/:id", deleteStudentById);


export default router;
