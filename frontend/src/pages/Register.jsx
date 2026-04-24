import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../store/slices/authSlice.js";
import { showToast } from "../utils/toastHelper.js";

const Register = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isLoading } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        username: "",
        password: ""
    });

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await dispatch(registerUser(formData)).unwrap();
            showToast("Registration successful. Please login.", "success");
            navigate("/login");
        } catch (error) {
            showToast(error, "error");
        }
    };

    const fields = [
        { name: "fullName", label: "Full Name", type: "text", placeholder: "John Doe" },
        { name: "email", label: "Email Address", type: "email", placeholder: "you@example.com" },
        { name: "username", label: "Username", type: "text", placeholder: "johndoe" },
        { name: "password", label: "Password", type: "password", placeholder: "Create a strong password" }
    ];

    return (
        <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12 bg-slate-50">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link to="/" className="text-slate-900 font-bold text-2xl tracking-tight">
                        Team<span className="text-indigo-600">Space</span>
                    </Link>
                    <p className="text-slate-500 text-sm mt-2">Create your account to get started</p>
                </div>

                <div className="bg-white border border-slate-200 shadow-xl rounded-2xl p-8">
                    <h2 className="text-slate-900 font-semibold text-xl mb-6">Create an account</h2>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {fields.map((field) => (
                            <div key={field.name} className="flex flex-col gap-1.5">
                                <label className="text-slate-600 text-xs font-semibold tracking-wide uppercase">
                                    {field.label}
                                </label>
                                <input
                                    type={field.type}
                                    name={field.name}
                                    value={formData[field.name]}
                                    onChange={handleChange}
                                    required
                                    placeholder={field.placeholder}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
                                />
                            </div>
                        ))}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="mt-2 w-full py-3 rounded-xl text-white font-semibold text-sm bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow-md"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                    Creating account...
                                </span>
                            ) : (
                                "Create Account"
                            )}
                        </button>
                    </form>

                    <p className="text-center text-slate-500 text-sm mt-6">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors duration-200"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;