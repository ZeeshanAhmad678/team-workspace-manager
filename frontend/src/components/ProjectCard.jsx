import { useState } from "react";
import { useSelector } from "react-redux";

const ProjectCard = ({ project, onEdit, onDelete }) => {
    const { user } = useSelector((state) => state.auth);
    const [isExpanded, setIsExpanded] = useState(false);

    const permissions = user?.role?.permissions || [];
    const isAdmin = user?.role?.name?.toLowerCase() === "admin";
    const isOwner = project.owner?._id === user?._id || project.owner === user?._id;

    const canEdit = isAdmin || (permissions.includes("edit_project") && isOwner);
    const canDelete = isAdmin || (permissions.includes("delete_project") && isOwner);

    const handleEditClick = (e) => {
        e.stopPropagation();
        onEdit(project);
    };

    const handleDeleteClick = (e) => {
        e.stopPropagation();
        onDelete(project._id);
    };

    const toggleExpand = () => {
        setIsExpanded((prev) => !prev);
    };

    return (
        <div 
            onClick={toggleExpand}
            className={`bg-white border rounded-2xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col gap-4 overflow-hidden ${
                isExpanded ? "border-indigo-300 ring-4 ring-indigo-50/50" : "border-slate-200 hover:border-indigo-200"
            }`}
        >
            <div className="flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-3">
                    <h3 className="text-slate-900 font-bold text-lg leading-snug tracking-tight">
                        {project.name}
                    </h3>
                    <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">
                        {isExpanded ? "Collapse" : "Expand"}
                    </span>
                </div>
                
                {project.description && (
                    <p className={`text-slate-600 text-sm leading-relaxed transition-all duration-300 ${isExpanded ? "line-clamp-none mt-2" : "line-clamp-2"}`}>
                        {project.description}
                    </p>
                )}
            </div>

            {isExpanded && (
                <div className="animate-[fadeIn_0.2s_ease-in-out] bg-slate-50 rounded-xl p-4 mt-2 border border-slate-100">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Created At</p>
                            <p className="text-xs font-medium text-slate-700">
                                {new Date(project.createdAt || Date.now()).toLocaleDateString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</p>
                            <p className="text-xs font-bold text-emerald-600 bg-emerald-50 w-fit px-2 py-0.5 rounded-full">Active</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                {project.owner?.fullName ? (
                    <div className="flex items-center gap-2.5">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${isOwner ? "bg-indigo-600 text-white" : "bg-indigo-100 text-indigo-700"}`}>
                            {isOwner ? "Y" : project.owner.fullName.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">Project Lead</span>
                            <span className={`text-xs font-semibold leading-tight ${isOwner ? "text-indigo-600" : "text-slate-700"}`}>
                                {isOwner ? "YOU" : project.owner.fullName}
                            </span>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-[10px]">
                            ?
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">Project Lead</span>
                            <span className="text-xs font-medium text-slate-400 italic leading-tight">
                                Unassigned
                            </span>
                        </div>
                    </div>
                )}

                {(canEdit || canDelete) && (
                    <div className="flex items-center gap-2">
                        {canEdit && (
                            <button
                                onClick={handleEditClick}
                                className="text-xs font-bold text-indigo-600 hover:text-white px-3 py-1.5 rounded-md border border-indigo-100 hover:bg-indigo-600 transition-all duration-200"
                            >
                                Edit
                            </button>
                        )}
                        {canDelete && (
                            <button
                                onClick={handleDeleteClick}
                                className="text-xs font-bold text-red-500 hover:text-white px-3 py-1.5 rounded-md border border-red-100 hover:bg-red-500 transition-all duration-200"
                            >
                                Delete
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectCard;