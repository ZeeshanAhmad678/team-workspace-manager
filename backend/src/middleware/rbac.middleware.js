import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { Role } from "../models/role.model.js";
import { AbilityBuilder, createMongoAbility } from "@casl/ability";

const checkPermission = (requiredPermission) => {
    return asyncHandler(async (req, _, next) => {
        if (!req.user) {
            throw new ApiError(401, "Unauthorized request");
        }

        if (!req.user.role) {
            throw new ApiError(403, "No role assigned to this user");
        }

        const role = await Role.findById(req.user.role);

        if (!role) {
            throw new ApiError(403, "Assigned role does not exist");
        }

        const { can, build } = new AbilityBuilder(createMongoAbility);

        role.permissions.forEach((permission) => {
            can(permission, "all");
        });

        const ability = build();

        if (!ability.can(requiredPermission, "all")) {
            throw new ApiError(403, "You do not have permission to perform this action");
        }

        req.ability = ability;
        next();
    });
};

export { checkPermission };