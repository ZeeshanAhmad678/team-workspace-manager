import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logoutUser } from "../../store/slices/authSlice.js";
import { showToast } from "../../utils/toastHelper.js";

const Navbar = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useSelector((state) => state.auth);

    const permissions = user?.role?.permissions || [];
    const isAdmin = user?.role?.name?.toLowerCase() === "admin";
    const canViewRoles = permissions.includes("view_roles");

    const links = [
        { label: "Projects", to: "/projects" },
        { label: "Tasks", to: "/tasks" }
    ];

    if (isAdmin) {
        links.unshift({ label: "Dashboard", to: "/dashboard" });
    }

    if (canViewRoles) {
        links.push({ label: "Roles & Users", to: "/users" });
    }

    const handleLogout = async () => {
        try {
            await dispatch(logoutUser()).unwrap();
            showToast("Logged out successfully", "success");
            navigate("/login");
        } catch (error) {
            showToast(error, "error");
        }
    };

    return (
        <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
            <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
                <Link
                    to={isAuthenticated ? (isAdmin ? "/dashboard" : "/projects") : "/"}
                    className="text-slate-900 font-bold text-xl tracking-tight"
                >
                    Team<span className="text-indigo-600">Space</span>
                </Link>

                <nav className="flex items-center gap-2">
                    {isAuthenticated ? (
                        <>
                            <div className="hidden sm:flex items-center gap-1 mr-2">
                                {links.map((link) => (
                                    <Link
                                        key={link.to}
                                        to={link.to}
                                        className="text-sm text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg transition-colors duration-200 hover:bg-slate-100"
                                    >
                                        {link.label}
                                    </Link>
                                ))}
                            </div>

                            <div className="h-4 w-px bg-slate-200 hidden sm:block mx-1" />

                            <div className="hidden sm:flex items-center gap-2">
                                <span className="text-sm text-slate-600 font-medium px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200">
                                    {user?.fullName || user?.username}
                                </span>
                                {user?.role?.name && (
                                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full capitalize">
                                        {user.role.name}
                                    </span>
                                )}
                            </div>

                            <button
                                onClick={handleLogout}
                                className="text-sm text-white font-medium px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md ml-2"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="text-sm text-slate-600 hover:text-slate-900 px-4 py-2 rounded-lg transition-colors duration-200 hover:bg-slate-100"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="text-sm text-white font-medium px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Navbar;