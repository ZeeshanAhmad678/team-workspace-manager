import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice.js";
import projectReducer from "./slices/projectSlice.js";
import taskReducer from "./slices/taskSlice.js";
import userReducer from "./slices/userSlice.js";
import roleReducer from "./slices/roleSlice.js";

const store = configureStore({
    reducer: {
        auth: authReducer,
        projects: projectReducer,
        tasks: taskReducer,
        users: userReducer,
        roles: roleReducer
    }
});

export default store;