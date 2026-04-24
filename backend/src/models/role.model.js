import mongoose, { Schema } from "mongoose";

const roleSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },
        permissions: [
            {
                type: String,
                required: true
            }
        ]
    },
    {
        timestamps: true
    }
);

export const Role = mongoose.model("Role", roleSchema);