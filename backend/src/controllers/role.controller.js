import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Role } from "../models/role.model.js";
import { User } from "../models/user.model.js";

const createRole = asyncHandler(async (req, res) => {
    const { name, permissions } = req.body;

    if (!name || !permissions || permissions.length === 0) {
        throw new ApiError(400, "Role name and permissions are required");
    }

    const existingRole = await Role.findOne({ name });

    if (existingRole) {
        throw new ApiError(409, "A role with this name already exists");
    }

    const role = await Role.create({ name, permissions });

    return res.status(201).json(
        new ApiResponse(201, role, "Role created successfully")
    );
});

const updateRolePermissions = asyncHandler(async (req, res) => {
    const { roleId } = req.params;
    const { permissions } = req.body;

    if (!permissions || permissions.length === 0) {
        throw new ApiError(400, "Permissions array is required");
    }

    const role = await Role.findByIdAndUpdate(
        roleId,
        { $set: { permissions } },
        { returnDocument: "after" }
    );

    if (!role) {
        throw new ApiError(404, "Role not found");
    }

    return res.status(200).json(
        new ApiResponse(200, role, "Role permissions updated successfully")
    );
});

const getAllRoles = asyncHandler(async (req, res) => {
    const roles = await Role.find();

    return res.status(200).json(
        new ApiResponse(200, roles, "Roles fetched successfully")
    );
});

const assignRoleToUser = asyncHandler(async (req, res) => {
    const { userId, roleId } = req.body;

    if (!userId || !roleId) {
        throw new ApiError(400, "User ID and Role ID are required");
    }

    const role = await Role.findById(roleId);

    if (!role) {
        throw new ApiError(404, "Role not found");
    }

    const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $set: { role: roleId } },
    { returnDocument: "after" }
    )
    .populate("role")
    .select("-password");

    if (!updatedUser) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(200, updatedUser, "Role assigned to user successfully")
    );
});

const deleteRole = asyncHandler(async (req, res) => {
    const { roleId } = req.params;

    const usersWithRole = await User.countDocuments({ role: roleId });
    if (usersWithRole > 0) {
        throw new ApiError(400, "Cannot delete a role that is currently assigned to users");
    }

    const role = await Role.findByIdAndDelete(roleId);
    
    if (!role) {
        throw new ApiError(404, "Role not found");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Role deleted successfully")
    );
});

export { createRole, updateRolePermissions, getAllRoles, assignRoleToUser, deleteRole };
