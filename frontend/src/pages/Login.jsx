import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { loginUser } from "../store/slices/authSlice.js";
import { showToast } from "../utils/toastHelper.js";

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isLoading } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({ email: "", password: "" });

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await dispatch(loginUser({ email: formData.email, password: formData.password })).unwrap();
            showToast("Login successful", "success");
            navigate("/dashboard");
        } catch (error) {
            showToast(error, "error");
        }
    };

    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 bg-slate-50">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link to="/" className="text-slate-900 font-bold text-2xl tracking-tight">
                        Team<span className="text-indigo-600">Space</span>
                    </Link>
                    <p className="text-slate-500 text-sm mt-2">Sign in to your workspace</p>
                </div>

                <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-8">
                    <h2 className="text-slate-900 font-semibold text-xl mb-6">Welcome back</h2>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-600 text-xs font-semibold tracking-wide uppercase">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="you@example.com"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-600 text-xs font-semibold tracking-wide uppercase">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="Enter your password"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="mt-2 w-full py-3 rounded-xl text-white font-semibold text-sm bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Signing in...
                                </span>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    <p className="text-center text-slate-500 text-sm mt-6">
                        No account yet?{" "}
                        <Link
                            to="/register"
                            className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors duration-200"
                        >
                            Create one
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;