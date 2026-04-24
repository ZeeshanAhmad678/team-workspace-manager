import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

const initialState = {
    projects: [],
    isLoading: false,
    error: null
};

export const fetchProjects = createAsyncThunk("projects/fetchProjects", async (_, thunkAPI) => {
    try {
        const response = await api.get("/projects");
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to fetch projects");
    }
});

export const createProject = createAsyncThunk("projects/createProject", async (projectData, thunkAPI) => {
    try {
        const response = await api.post("/projects", projectData);
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to create project");
    }
});

export const updateProject = createAsyncThunk("projects/updateProject", async ({ id, ...projectData }, thunkAPI) => {
    try {
        const response = await api.patch(`/projects/${id}`, projectData);
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to update project");
    }
});

export const deleteProject = createAsyncThunk("projects/deleteProject", async (id, thunkAPI) => {
    try {
        await api.delete(`/projects/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to delete project");
    }
});

const projectSlice = createSlice({
    name: "projects",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProjects.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchProjects.fulfilled, (state, action) => {
                state.isLoading = false;
                state.projects = action.payload;
                state.error = null;
            })
            .addCase(fetchProjects.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(createProject.fulfilled, (state, action) => {
                state.projects.push(action.payload);
            })
            .addCase(updateProject.fulfilled, (state, action) => {
                const index = state.projects.findIndex((p) => p._id === action.payload._id);
                if (index !== -1) {
                    state.projects[index] = action.payload;
                }
            })
            .addCase(deleteProject.fulfilled, (state, action) => {
                state.projects = state.projects.filter((p) => p._id !== action.payload);
            });
    }
});

export default projectSlice.reducer;