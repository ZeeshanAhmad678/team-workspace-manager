import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchTasksByProject, createTask, updateTask, deleteTask, clearTasks } from "../store/slices/taskSlice.js";
import { fetchProjects } from "../store/slices/projectSlice.js";
import { fetchUsers } from "../store/slices/userSlice.js";
import TaskCard from "../components/TaskCard.jsx";
import { showToast } from "../utils/toastHelper.js";

const Tasks = () => {
    const dispatch = useDispatch();
    const { tasks, isLoading, error } = useSelector((state) => state.tasks);
    const { projects } = useSelector((state) => state.projects);
    const { users } = useSelector((state) => state.users);
    const { user } = useSelector((state) => state.auth);

    const permissions = user?.role?.permissions || [];
    const isAdmin = user?.role?.name?.toLowerCase() === "admin";
    const canCreateTask = permissions.includes("create_task");

    const [selectedProject, setSelectedProject] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ title: "", description: "", assignedTo: "" });
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        dispatch(fetchProjects());
        dispatch(fetchUsers());
        return () => {
            dispatch(clearTasks());
        };
    }, [dispatch]);

    const handleProjectChange = (e) => {
        const projectId = e.target.value;
        setSelectedProject(projectId);
        setShowForm(false);
        setEditingId(null);
        setSearchTerm("");
        if (projectId) {
            dispatch(fetchTasksByProject(projectId));
        } else {
            dispatch(clearTasks());
        }
    };

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleToggleForm = () => {
        if (showForm) {
            setShowForm(false);
            setEditingId(null);
            setFormData({ title: "", description: "", assignedTo: "" });
        } else {
            setShowForm(true);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const submitData = { ...formData, project: selectedProject };

        if (!isAdmin && !editingId) {
            submitData.assignedTo = user._id;
        }

        if (!submitData.assignedTo) {
            delete submitData.assignedTo;
        }

        try {
            if (editingId) {
                await dispatch(updateTask({ id: editingId, ...submitData })).unwrap();
                showToast("Task updated successfully", "success");
            } else {
                await dispatch(createTask(submitData)).unwrap();
                showToast("Task created successfully", "success");
            }
            setFormData({ title: "", description: "", assignedTo: "" });
            setEditingId(null);
            setShowForm(false);
        } catch (err) {
            showToast(err, "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditTask = (task) => {
        setFormData({
            title: task.title || "",
            description: task.description || "",
            assignedTo: task.assignedTo?._id || task.assignedTo || ""
        });
        setEditingId(task._id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDeleteTask = async (taskId) => {
        if (window.confirm("Are you sure you want to delete this task? This action cannot be undone.")) {
            try {
                await dispatch(deleteTask(taskId)).unwrap();
                showToast("Task deleted successfully", "success");
            } catch (err) {
                showToast(err, "error");
            }
        }
    };

    const filteredTasks = tasks.filter((t) =>
        t.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mx-auto">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Workspace Tasks</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Select a project below to manage its specific tasks and assignments.
                    </p>
                </div>
                {canCreateTask && selectedProject && (
                    <button
                        onClick={handleToggleForm}
                        className="text-sm text-white font-semibold px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                    >
                        {showForm ? "Cancel Creation" : "Create New Task"}
                    </button>
                )}
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm mb-8 flex flex-col md:flex-row items-center gap-6 relative z-10">
                <div className="w-full md:w-1/2 flex flex-col gap-2">
                    <label className="text-slate-600 text-xs font-bold tracking-wide uppercase">
                        Active Project Filter
                    </label>
                    <div className="relative">
                        <select
                            value={selectedProject}
                            onChange={handleProjectChange}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 text-sm font-semibold outline-none transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 cursor-pointer appearance-none"
                        >
                            <option value="">-- Select a Project to view tasks --</option>
                            {projects.map((project) => (
                                <option key={project._id} value={project._id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                            <span className="text-slate-400 text-xs font-bold">▼</span>
                        </div>
                    </div>
                </div>

                {selectedProject && (
                    <div className="w-full md:w-1/2 flex flex-col gap-2 animate-[fadeIn_0.3s_ease-in-out]">
                        <label className="text-slate-600 text-xs font-bold tracking-wide uppercase">
                            Search Tasks
                        </label>
                        <input
                            type="text"
                            placeholder="Find tasks by title or keyword..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </div>
                )}
            </div>

            {canCreateTask && showForm && selectedProject && (
                <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-lg mb-8 animate-[fadeIn_0.3s_ease-in-out]">
                    <h2 className="text-lg font-bold text-slate-900 mb-6">
                        {editingId ? "Update the Task" : "Define a New Task"}
                    </h2>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <label className="text-slate-600 text-xs font-bold tracking-wide uppercase">
                                Task Title
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="E.g., Implement authentication middleware"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
                            />
                        </div>

                        {isAdmin && (
                            <div className="flex flex-col gap-2">
                                <label className="text-slate-600 text-xs font-bold tracking-wide uppercase">
                                    Assign To (Optional)
                                </label>
                                <div className="relative">
                                    <select
                                        name="assignedTo"
                                        value={formData.assignedTo}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white cursor-pointer appearance-none"
                                    >
                                        <option value="">-- Unassigned --</option>
                                        {users.map((u) => (
                                            <option key={u._id} value={u._id}>
                                                {u._id === user._id ? "YOU" : u.fullName} (@{u.username})
                                            </option>
                                        ))}
                                    </select>
                                    <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                        <span className="text-slate-400 text-xs font-bold">▼</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex flex-col gap-2">
                            <label className="text-slate-600 text-xs font-bold tracking-wide uppercase">
                                Detailed Requirements
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Provide specific instructions for this task..."
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white resize-none"
                            />
                        </div>
                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="text-sm text-white font-bold px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                            >
                                {submitting ? (
                                    <span className="flex items-center gap-2">
                                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                        {editingId ? "Updating..." : "Creating Task..."}
                                    </span>
                                ) : (
                                    editingId ? "Save Updates" : "Create Task"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {!selectedProject && (
                <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-slate-200 rounded-2xl shadow-sm">
                    <div className="w-16 h-1 rounded-full bg-indigo-200 mb-5" />
                    <p className="text-slate-900 font-bold text-xl mb-2">No Project Selected</p>
                    <p className="text-slate-500 text-base max-w-sm">
                        Please select a project from the dropdown menu above to view its associated tasks.
                    </p>
                </div>
            )}

            {selectedProject && isLoading && (
                <div className="flex items-center justify-center py-20">
                    <span className="w-8 h-8 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
                </div>
            )}

            {selectedProject && !isLoading && error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-5 text-sm font-medium text-red-700 shadow-sm animate-[fadeIn_0.3s_ease-in-out]">
                    {error}
                </div>
            )}

            {selectedProject && !isLoading && !error && filteredTasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-slate-200 rounded-2xl shadow-sm animate-[fadeIn_0.3s_ease-in-out]">
                    <div className="w-12 h-1 rounded-full bg-indigo-200 mb-5" />
                    <p className="text-slate-900 font-bold text-lg mb-2">No tasks found</p>
                    <p className="text-slate-500 text-sm">
                        {searchTerm ? "No tasks match your search." : "This project currently has no tasks."}
                    </p>
                </div>
            )}

            {selectedProject && !isLoading && filteredTasks.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-[fadeIn_0.4s_ease-in-out]">
                    {filteredTasks.map((task) => (
                        <TaskCard 
                            key={task._id} 
                            task={task} 
                            onEdit={handleEditTask}
                            onDelete={handleDeleteTask}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Tasks;