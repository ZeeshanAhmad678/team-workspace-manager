import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { checkAuth } from "./store/slices/authSlice.js";

import AuthGuard from "./components/auth/AuthGuard.jsx";
import Layout from "./components/layout/Layout.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Projects from "./pages/Projects.jsx";
import Tasks from "./pages/Tasks.jsx";
import ManageUsers from "./pages/ManageUser.jsx";

const App = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(checkAuth());
    }, [dispatch]);

    return (
        <BrowserRouter>
            <ToastContainer
                theme="light"
                hideProgressBar={true}
                position="bottom-right"
                closeButton={false}
                toastClassName={() => ""}
            />
            <AuthGuard>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="/" element={<Landing />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/projects" element={<Projects />} />
                        <Route path="/tasks" element={<Tasks />} />
                        <Route path="/users" element={<ManageUsers />} />
                    </Route>
                </Routes>
            </AuthGuard>
        </BrowserRouter>
    );
};

export default App;