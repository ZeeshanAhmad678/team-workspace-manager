import { Navigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

const guestOnlyPaths = ["/", "/login", "/register"];

const AuthGuard = ({ children }) => {
    const { isAuthenticated, isLoading, user } = useSelector((state) => state.auth);
    const location = useLocation();

    const permissions = user?.role?.permissions || [];
    const canViewRoles = permissions.includes("view_roles");
    const isAdmin = user?.role?.name?.toLowerCase() === "admin";

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                <span className="w-6 h-6 border-2 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated) {
        if (guestOnlyPaths.includes(location.pathname)) {
            return children;
        }
        return <Navigate to="/login" replace />;
    }

    if (isAuthenticated) {
        if (guestOnlyPaths.includes(location.pathname)) {
            return <Navigate to={isAdmin ? "/dashboard" : "/projects"} replace />;
        }

        if (location.pathname === "/dashboard" && !isAdmin) {
            return <Navigate to="/projects" replace />;
        }

        if (location.pathname === "/users" && !canViewRoles) {
            return <Navigate to="/projects" replace />;
        }
    }

    return children;
};

export default AuthGuard;