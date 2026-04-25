import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

const initialState = {
    roles: [],
    isLoading: false,
    error: null
};

export const fetchRoles = createAsyncThunk("roles/fetchRoles", async (_, thunkAPI) => {
    try {
        const response = await api.get("/roles");
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to fetch roles");
    }
});

export const createRole = createAsyncThunk("roles/createRole", async ({ name, permissions }, thunkAPI) => {
    try {
        const response = await api.post("/roles", { name, permissions });
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to create role");
    }
});

export const updateRole = createAsyncThunk("roles/updateRole", async ({ id, name, permissions }, thunkAPI) => {
    try {
        const response = await api.patch(`/roles/${id}`, { name, permissions });
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to update role");
    }
});
export const deleteRole = createAsyncThunk("roles/deleteRole", async (id, thunkAPI) => {
    try {
        await api.delete(`/roles/${id}`);
        return id;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to delete role");
    }
});

const roleSlice = createSlice({
    name: "roles",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchRoles.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchRoles.fulfilled, (state, action) => {
                state.isLoading = false;
                state.roles = action.payload;
                state.error = null;
            })
            .addCase(fetchRoles.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(createRole.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(createRole.fulfilled, (state, action) => {
                state.isLoading = false;
                state.roles.push(action.payload);
                state.error = null;
            })
            .addCase(createRole.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(updateRole.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(updateRole.fulfilled, (state, action) => {
                state.isLoading = false;
                const index = state.roles.findIndex((r) => r._id === action.payload._id);
                if (index !== -1) {
                    state.roles[index] = action.payload;
                }
                state.error = null;
            })
            .addCase(updateRole.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(deleteRole.fulfilled, (state, action) => {
                state.roles = state.roles.filter((role) => role._id !== action.payload);
                state.error = null;
            })
            .addCase(deleteRole.rejected, (state, action) => {
                state.error = action.payload;
            });
    }
});

export default roleSlice.reducer;