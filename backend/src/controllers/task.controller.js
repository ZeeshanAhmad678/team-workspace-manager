import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Task } from "../models/task.model.js";

const createTask = asyncHandler(async (req, res) => {
    const { title, description, status, project } = req.body;

    if (!title?.trim()) {
        throw new ApiError(400, "Task title is required");
    }

    if (!project) {
        throw new ApiError(400, "Project ID is required");
    }

    const taskPayload = {
        title,
        description,
        project
    };

    if (status) {
        taskPayload.status = status;
    }

    const task = await Task.create(taskPayload);

    const createdTask = await Task.findById(task._id)
        .populate("project", "name description");

    return res.status(201).json(
        new ApiResponse(201, createdTask, "Task created successfully")
    );
});

const getTasksByProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const tasks = await Task.find({ project: projectId })
        .populate("project", "name description")
        .populate("assignedTo", "fullName email");

    return res.status(200).json(
        new ApiResponse(200, tasks, "Tasks fetched successfully")
    );
});

const updateTask = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const updatedTask = await Task.findByIdAndUpdate(
        taskId,
        { $set: req.body },
        { returnDocument: "after" }
    )
    .populate("project", "name description")
    .populate("assignedTo", "fullName email");

    if (!updatedTask) {
        throw new ApiError(404, "Task not found");
    }

    return res.status(200).json(
        new ApiResponse(200, updatedTask, "Task updated successfully")
    );
});

const deleteTask = asyncHandler(async (req, res) => {
    const { taskId } = req.params;

    const deletedTask = await Task.findByIdAndDelete(taskId);

    if (!deletedTask) {
        throw new ApiError(404, "Task not found");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, "Task deleted successfully")
    );
});

export { createTask, getTasksByProject, updateTask, deleteTask };