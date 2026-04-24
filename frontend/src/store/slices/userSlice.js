import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

const initialState = {
    users: [],
    isLoading: false,
    error: null
};

export const fetchUsers = createAsyncThunk("users/fetchUsers", async (_, thunkAPI) => {
    try {
        const response = await api.get("/users");
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to fetch users");
    }
});

export const updateUserRole = createAsyncThunk("users/updateUserRole", async ({ id, role }, thunkAPI) => {
    try {
        // Correctly mapped to your backend's assignRoleToUser controller
        const response = await api.post("/roles/assign", {
            userId: id,
            roleId: role
        });
        return response.data.data;
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response?.data?.message || "Failed to update role");
    }
});

const userSlice = createSlice({
    name: "users",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchUsers.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchUsers.fulfilled, (state, action) => {
                state.isLoading = false;
                state.users = action.payload;
                state.error = null;
            })
            .addCase(fetchUsers.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(updateUserRole.pending, (state) => {
                state.isLoading = false;
                state.error = null;
            })
            .addCase(updateUserRole.fulfilled, (state, action) => {
                state.isLoading = false;
                const index = state.users.findIndex((u) => u._id === action.payload._id);
                if (index !== -1) {
                    state.users[index] = action.payload;
                }
                state.error = null;
            })
            .addCase(updateUserRole.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    }
});

export default userSlice.reducer;