import { Router } from "express";
import {
    createTask,
    getTasksByProject,
    updateTask,
    deleteTask
} from "../controllers/task.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, createTask);
router.route("/project/:projectId").get(verifyJWT, getTasksByProject);
router.route("/:taskId").patch(verifyJWT, updateTask);
router.route("/:taskId").delete(verifyJWT, deleteTask);

export default router;