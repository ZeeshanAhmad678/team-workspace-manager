import { Router } from "express";
import {
    createProject,
    getAllProjects,
    updateProject
} from "../controllers/project.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { checkPermission } from "../middleware/rbac.middleware.js";

const router = Router();

router.route("/").post(verifyJWT, checkPermission("create_project"), createProject);
router.route("/").get(verifyJWT, getAllProjects);
router.route("/:projectId").patch(verifyJWT, checkPermission("edit_project"), updateProject);

export default router;