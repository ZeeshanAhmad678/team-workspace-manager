import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

const initialState = {
    tasks: [],
    isLoading: false,
    error: null
};

export const fetchTasksByProject = createAsyncThunk("tasks/fetchTasksByProject", async (projectId, thunkAPI) => {
    try {
        const response = await api.get(`/tasks/project/${projectId}`);
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to fetch tasks");
    }
});

export const createTask = createAsyncThunk("tasks/createTask", async (taskData, thunkAPI) => {
    try {
        const response = await api.post("/tasks", taskData);
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to create task");
    }
});

export const updateTaskStatus = createAsyncThunk("tasks/updateTaskStatus", async ({ id, status }, thunkAPI) => {
    try {
        const response = await api.patch(`/tasks/${id}`, { status });
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to update task status");
    }
});

export const updateTask = createAsyncThunk("tasks/updateTask", async ({ id, ...taskData }, thunkAPI) => {
    try {
        const response = await api.patch(`/tasks/${id}`, taskData);
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to update task");
    }
});

export const deleteTask = createAsyncThunk("tasks/deleteTask", async (id, thunkAPI) => {
    try {
        await api.delete(`/tasks/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to delete task");
    }
});

const taskSlice = createSlice({
    name: "tasks",
    initialState,
    reducers: {
        clearTasks: (state) => {
            state.tasks = [];
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTasksByProject.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchTasksByProject.fulfilled, (state, action) => {
                state.isLoading = false;
                state.tasks = action.payload;
                state.error = null;
            })
            .addCase(fetchTasksByProject.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(createTask.fulfilled, (state, action) => {
                state.tasks.push(action.payload);
            })
            .addCase(updateTaskStatus.fulfilled, (state, action) => {
                const index = state.tasks.findIndex((t) => t._id === action.payload._id);
                if (index !== -1) {
                    state.tasks[index] = action.payload;
                }
            })
            .addCase(updateTask.fulfilled, (state, action) => {
                const index = state.tasks.findIndex((t) => t._id === action.payload._id);
                if (index !== -1) {
                    state.tasks[index] = action.payload;
                }
            })
            .addCase(deleteTask.fulfilled, (state, action) => {
                state.tasks = state.tasks.filter((t) => t._id !== action.payload);
            });
    }
});

export const { clearTasks } = taskSlice.actions;
export default taskSlice.reducer;