import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchProjects } from "../store/slices/projectSlice.js";
import { fetchTasksByProject } from "../store/slices/taskSlice.js";
import { fetchUsers } from "../store/slices/userSlice.js";

const statusConfig = {
    pending: {
        label: "Pending",
        className: "bg-amber-50 text-amber-600 border border-amber-100"
    },
    "in-progress": {
        label: "In Progress",
        className: "bg-blue-50 text-blue-600 border border-blue-100"
    },
    completed: {
        label: "Completed",
        className: "bg-emerald-50 text-emerald-600 border border-emerald-100"
    }
};

const StatCard = ({ label, value, accent }) => (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col gap-2">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
        <p className={`text-3xl font-bold ${accent || "text-slate-900"}`}>{value}</p>
    </div>
);

const Dashboard = () => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { projects } = useSelector((state) => state.projects);
    const { tasks } = useSelector((state) => state.tasks);
    const { users } = useSelector((state) => state.users);

    const permissions = user?.role?.permissions || [];
    const canViewRoles = permissions.includes("view_roles");

    const adminCards = [
        {
            title: "Manage Projects",
            description: "Create, update, and remove workspace projects.",
            to: "/projects",
            permissions: ["create_project", "edit_project", "delete_project"],
            visible: true
        },
        {
            title: "Role & User Management",
            description: "Oversee team members, assign roles, and configure permissions.",
            to: "/users",
            permissions: ["view_roles", "create_role", "update_role", "assign_role"],
            visible: canViewRoles
        },
        {
            title: "Task Oversight",
            description: "Create, manage, and remove tasks across all projects.",
            to: "/tasks",
            permissions: ["create_task", "edit_task", "delete_task"],
            visible: true
        }
    ].filter((card) => card.visible);

    useEffect(() => {
        dispatch(fetchProjects());
        dispatch(fetchUsers());
    }, [dispatch]);

    useEffect(() => {
        if (projects.length > 0) {
            projects.forEach((project) => {
                dispatch(fetchTasksByProject(project._id));
            });
        }
    }, [dispatch, projects]);

    const totalProjects = projects.length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "completed").length;
    const pendingTasks = tasks.filter((t) => t.status === "pending").length;
    const totalUsers = users.length;

    return (
        <div className="container mx-auto flex flex-col gap-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Welcome back, {user?.fullName || user?.username}
                </h1>
                <p className="text-slate-500 text-sm mt-1">
                    Here is a live overview of your workspace activity.
                </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Projects" value={totalProjects} />
                <StatCard label="Total Tasks" value={totalTasks} />
                <StatCard label="Completed Tasks" value={completedTasks} accent="text-emerald-600" />
                <StatCard label="Pending Tasks" value={pendingTasks} accent="text-amber-600" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {adminCards.map((card) => (
                    <Link
                        key={card.to}
                        to={card.to}
                        className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all duration-200 cursor-pointer group flex flex-col gap-4"
                    >
                        <div className="w-8 h-1 rounded-full bg-indigo-500 group-hover:w-12 transition-all duration-300" />
                        <div>
                            <h2 className="text-slate-900 font-semibold text-base mb-1">{card.title}</h2>
                            <p className="text-slate-500 text-sm leading-relaxed">{card.description}</p>
                        </div>
                        <div className="mt-auto">
                            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                                Permissions
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                                {card.permissions.map((perm) => (
                                    <span
                                        key={perm}
                                        className="text-xs font-mono text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded"
                                    >
                                        {perm}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                        <h2 className="text-base font-semibold text-slate-900">Project Ownership</h2>
                        <Link
                            to="/projects"
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors duration-200"
                        >
                            View All
                        </Link>
                    </div>
                    {projects.length === 0 ? (
                        <div className="flex items-center justify-center py-12">
                            <p className="text-sm text-slate-400">No projects found.</p>
                        </div>
                    ) : (
                        <div className="max-h-96 overflow-y-auto divide-y divide-slate-50">
                            {projects.map((project) => (
                                <div
                                    key={project._id}
                                    className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50 transition-colors duration-150"
                                >
                                    <p className="text-sm font-medium text-slate-800 truncate max-w-[55%]">
                                        {project.name}
                                    </p>
                                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-full shrink-0 ml-2">
                                        {project.owner?.fullName || "Unassigned"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col">
                    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                        <h2 className="text-base font-semibold text-slate-900">Task Assignments</h2>
                        <Link
                            to="/tasks"
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors duration-200"
                        >
                            View All
                        </Link>
                    </div>
                    {tasks.length === 0 ? (
                        <div className="flex items-center justify-center py-12">
                            <p className="text-sm text-slate-400">No tasks found.</p>
                        </div>
                    ) : (
                        <div className="max-h-96 overflow-y-auto divide-y divide-slate-50">
                            {tasks.map((task) => {
                                const status = statusConfig[task.status] || statusConfig.pending;
                                return (
                                    <div
                                        key={task._id}
                                        className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50 transition-colors duration-150"
                                    >
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                            <p className="text-sm font-medium text-slate-800 truncate">
                                                {task.title}
                                            </p>
                                            <p className="text-xs text-slate-400 truncate">
                                                {task.assignedTo?.fullName || "Unassigned"}
                                            </p>
                                        </div>
                                        <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${status.className}`}>
                                            {status.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                <h2 className="text-base font-semibold text-slate-900 mb-4">Workspace Summary</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: "Total Members", value: totalUsers },
                        { label: "Active Projects", value: totalProjects },
                        { label: "Tasks In Progress", value: tasks.filter((t) => t.status === "in-progress").length },
                        {
                            label: "Completion Rate",
                            value: totalTasks > 0 ? `${Math.round((completedTasks / totalTasks) * 100)}%` : "0%"
                        }
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col gap-1 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all duration-200"
                        >
                            <p className="text-xs text-slate-400 font-medium">{item.label}</p>
                            <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;