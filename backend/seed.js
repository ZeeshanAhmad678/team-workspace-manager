import mongoose from "mongoose";
import dotenv from "dotenv";
import { User } from "./src/models/user.model.js";
import { Role } from "./src/models/role.model.js";
import { DB_NAME } from "./src/constants.js";

dotenv.config({ path: "./.env" });

const seedDatabase = async () => {
    try {
        await mongoose.connect(`${process.env.DATABASE_URI}/${DB_NAME}`);

        await User.deleteMany({});
        await Role.deleteMany({});

        const adminRole = await Role.create({
            name: "admin",
            permissions: [
                "create_project",
                "edit_project",
                "delete_project",
                "view_roles",
                "create_role",
                "update_role",
                "assign_role",
                "create_task",
                "edit_task",
                "delete_task"
            ]
        });

        await User.create({
            fullName: "System Admin",
            email: "admin@teamspace.com",
            username: "admin",
            password: "password123",
            role: adminRole._id
        });

        console.log("Database seeded successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
};

seedDatabase();