import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Project } from "../models/project.model.js";

const createProject = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    if (!name?.trim()) {
        throw new ApiError(400, "Project name is required");
    }

    const project = await Project.create({
        name,
        description,
        owner: req.user._id
    });

    const createdProject = await Project.findById(project._id)
        .populate("owner", "fullName email");

    return res.status(201).json(
        new ApiResponse(201, project, "Project created successfully")
    );
});

const getAllProjects = asyncHandler(async (req, res) => {
    const projects = await Project.find()
     .populate("owner", "fullName email");

    return res.status(200).json(
        new ApiResponse(200, projects, "Projects fetched successfully")
    );
});

const updateProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const updatedProject = await Project.findByIdAndUpdate(
        projectId,
        { $set: req.body },
        { returnDocument: "after" }
    ).populate("owner", "fullName email");

    if (!updatedProject) {
        throw new ApiError(404, "Project not found");
    }

    return res.status(200).json(
        new ApiResponse(200, updatedProject, "Project updated successfully")
    );
});

export { createProject, getAllProjects, updateProject };