import { Router } from "express";
import {
    createRole,
    updateRolePermissions,
    getAllRoles,
    assignRoleToUser,
    deleteRole
} from "../controllers/role.controller.js";
import { verifyJWT } from "../middleware/auth.middleware.js";
import { checkPermission } from "../middleware/rbac.middleware.js";

const router = Router();

router.route("/").get(verifyJWT, checkPermission("view_roles"), getAllRoles);
router.route("/").post(verifyJWT, checkPermission("create_role"), createRole);
router.route("/:roleId").patch(verifyJWT, checkPermission("update_role"), updateRolePermissions);
router.route("/assign").post(verifyJWT, checkPermission("assign_role"), assignRoleToUser);
router.route("/:roleId").delete(verifyJWT, checkPermission("update_role"), deleteRole);

export default router;