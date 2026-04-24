import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjects, createProject, updateProject, deleteProject } from "../store/slices/projectSlice.js";
import { fetchUsers } from "../store/slices/userSlice.js";
import ProjectCard from "../components/ProjectCard.jsx";
import { showToast } from "../utils/toastHelper.js";

const Projects = () => {
    const dispatch = useDispatch();
    const { projects, isLoading, error } = useSelector((state) => state.projects);
    const { users } = useSelector((state) => state.users);
    const { user } = useSelector((state) => state.auth);

    const permissions = user?.role?.permissions || [];
    const isAdmin = user?.role?.name?.toLowerCase() === "admin";
    const canCreateProject = permissions.includes("create_project");

    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: "", description: "", owner: "" });
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        dispatch(fetchProjects());
        dispatch(fetchUsers());
    }, [dispatch]);

    const handleChange = (e) => {
        setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleToggleForm = () => {
        if (showForm) {
            setShowForm(false);
            setEditingId(null);
            setFormData({ name: "", description: "", owner: "" });
        } else {
            setShowForm(true);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        
        const submitData = { ...formData };

        if (!isAdmin && !editingId) {
            submitData.owner = user._id;
        }

        if (!submitData.owner) {
            delete submitData.owner;
        }

        try {
            if (editingId) {
                await dispatch(updateProject({ id: editingId, ...submitData })).unwrap();
                showToast("Project updated successfully", "success");
            } else {
                await dispatch(createProject(submitData)).unwrap();
                showToast("Project created successfully", "success");
            }
            setFormData({ name: "", description: "", owner: "" });
            setEditingId(null);
            setShowForm(false);
        } catch (err) {
            showToast(err, "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditProject = (project) => {
        setFormData({ 
            name: project.name || "", 
            description: project.description || "",
            owner: project.owner?._id || project.owner || ""
        });
        setEditingId(project._id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDeleteProject = async (projectId) => {
        if (window.confirm("Are you sure you want to delete this project? All associated tasks will be orphaned or deleted.")) {
            try {
                await dispatch(deleteProject(projectId)).unwrap();
                showToast("Project deleted successfully", "success");
            } catch (err) {
                showToast(err, "error");
            }
        }
    };

    const filteredProjects = projects.filter((p) =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Manage and track all your workspace projects.
                    </p>
                </div>
                {canCreateProject && (
                    <button
                        onClick={handleToggleForm}
                        className="text-sm text-white font-semibold px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-all duration-300 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                    >
                        {showForm ? "Cancel" : "New Project"}
                    </button>
                )}
            </div>

            <div className="mb-8 relative w-full md:w-96">
                <input
                    type="text"
                    placeholder="Search projects by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
                />
            </div>

            {canCreateProject && showForm && (
                <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-lg mb-8 animate-[fadeIn_0.3s_ease-in-out]">
                    <h2 className="text-lg font-bold text-slate-900 mb-6">
                        {editingId ? "Update the Project" : "Create a New Project"}
                    </h2>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <label className="text-slate-600 text-xs font-bold tracking-wide uppercase">
                                Project Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="Enter an impactful project name"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
                            />
                        </div>

                        {isAdmin && (
                            <div className="flex flex-col gap-2">
                                <label className="text-slate-600 text-xs font-bold tracking-wide uppercase">
                                    Project Lead (Optional)
                                </label>
                                <div className="relative">
                                    <select
                                        name="owner"
                                        value={formData.owner}
                                        onChange={handleChange}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white cursor-pointer appearance-none"
                                    >
                                        <option value="">-- Unassigned --</option>
                                        {users?.map((u) => (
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
                                Detailed Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Outline the goals and scope of this project..."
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
                                        {editingId ? "Updating..." : "Creating Project..."}
                                    </span>
                                ) : (
                                    editingId ? "Save Updates" : "Launch Project"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {isLoading && (
                <div className="flex items-center justify-center py-20">
                    <span className="w-8 h-8 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
                </div>
            )}

            {!isLoading && error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-5 text-sm font-medium text-red-700 shadow-sm animate-[fadeIn_0.3s_ease-in-out]">
                    {error}
                </div>
            )}

            {!isLoading && !error && filteredProjects.length === 0 && (
                <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-slate-200 rounded-xl shadow-sm animate-[fadeIn_0.3s_ease-in-out]">
                    <div className="w-12 h-1 rounded-full bg-indigo-200 mb-5" />
                    <p className="text-slate-900 font-bold text-lg mb-2">No projects found</p>
                    <p className="text-slate-500 text-sm">
                        {searchTerm ? "Adjust your search to find what you are looking for." : "Create your first project to get started."}
                    </p>
                </div>
            )}

            {!isLoading && filteredProjects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-[fadeIn_0.4s_ease-in-out]">
                    {filteredProjects.map((project) => (
                        <ProjectCard 
                            key={project._id} 
                            project={project} 
                            onEdit={handleEditProject} 
                            onDelete={handleDeleteProject} 
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Projects;