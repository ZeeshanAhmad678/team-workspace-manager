import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateTaskStatus, updateTask } from "../store/slices/taskSlice.js";
import { showToast } from "../utils/toastHelper.js";

const statusConfig = {
    pending: {
        label: "Pending",
        className: "bg-amber-50 text-amber-700 border-amber-200"
    },
    "in-progress": {
        label: "In Progress",
        className: "bg-blue-50 text-blue-700 border-blue-200"
    },
    completed: {
        label: "Completed",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200"
    }
};

const TaskCard = ({ task, onEdit, onDelete }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const { users } = useSelector((state) => state.users);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);

    const permissions = user?.role?.permissions || [];
    const isAdmin = user?.role?.name?.toLowerCase() === "admin";
    const isAssignedToMe = task.assignedTo?._id === user?._id || task.assignedTo === user?._id;
    
    const canMarkCompletedStatus = task.status !== "completed";
    const canEdit = (isAdmin || (permissions.includes("edit_task") && isAssignedToMe)) && canMarkCompletedStatus;
    const canDelete = isAdmin || (permissions.includes("delete_task") && isAssignedToMe);
    const canMarkCompleted = (isAdmin || isAssignedToMe) && canMarkCompletedStatus;
    const canAssign = isAdmin;

    const status = statusConfig[task.status] || statusConfig.pending;

    const handleMarkCompleted = async (e) => {
        e.stopPropagation();
        setIsUpdating(true);
        try {
            await dispatch(updateTaskStatus({ id: task._id, status: "completed" })).unwrap();
            showToast("Task marked as completed", "success");
        } catch (error) {
            showToast(error, "error");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleAssigneeChange = async (e) => {
        e.stopPropagation();
        const newAssignee = e.target.value;
        setIsAssigning(true);
        try {
            await dispatch(updateTask({ id: task._id, assignedTo: newAssignee })).unwrap();
            showToast("Assignee updated successfully", "success");
        } catch (error) {
            showToast(error, "error");
        } finally {
            setIsAssigning(false);
        }
    };

    const handleEditClick = (e) => {
        e.stopPropagation();
        onEdit(task);
    };

    const handleDeleteClick = (e) => {
        e.stopPropagation();
        onDelete(task._id);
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
            <div className="flex items-start justify-between gap-4">
                <h3 className="text-slate-900 font-bold text-base leading-snug tracking-tight">
                    {task.title}
                </h3>
                <span className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${status.className}`}>
                    {status.label}
                </span>
            </div>

            {task.description && (
                <p className={`text-slate-600 text-sm leading-relaxed transition-all duration-300 ${isExpanded ? "line-clamp-none" : "line-clamp-2"}`}>
                    {task.description}
                </p>
            )}

            {isExpanded && (
                <div className="animate-[fadeIn_0.2s_ease-in-out] bg-slate-50 rounded-xl p-4 mt-2 border border-slate-100 grid grid-cols-2 gap-4">
                     <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Task ID</p>
                        <p className="text-xs font-mono font-medium text-slate-600 truncate">
                            {task._id.slice(-6)}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Created</p>
                        <p className="text-xs font-medium text-slate-700">
                            {new Date(task.createdAt || Date.now()).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            )}

            <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                    
                    <div className="flex-1 max-w-[60%]">
                        {canAssign ? (
                            <div onClick={(e) => e.stopPropagation()} className="relative">
                                <select
                                    value={task.assignedTo?._id || task.assignedTo || ""}
                                    onChange={handleAssigneeChange}
                                    disabled={isAssigning}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-900 text-xs font-semibold outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 cursor-pointer appearance-none disabled:opacity-50"
                                >
                                    <option value="">Unassigned</option>
                                    {users.map((u) => (
                                        <option key={u._id} value={u._id}>
                                            {u._id === user?._id ? "YOU" : u.fullName}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                    <span className="text-slate-400 text-[10px] font-bold">▼</span>
                                </div>
                            </div>
                        ) : (
                            task.assignedTo?.fullName ? (
                                <div className="flex items-center gap-2">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] ${isAssignedToMe ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600"}`}>
                                        {isAssignedToMe ? "Y" : task.assignedTo.fullName.charAt(0)}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">Assignee</span>
                                        <span className={`text-xs font-semibold leading-tight ${isAssignedToMe ? "text-indigo-600" : "text-slate-700"}`}>
                                            {isAssignedToMe ? "YOU" : task.assignedTo.fullName}
                                        </span>
                                    </div>
                                </div>
                            ) : (
                                <span className="text-xs font-medium text-slate-400 italic">Unassigned</span>
                            )
                        )}
                    </div>

                    {(canEdit || canDelete) && (
                        <div className="flex items-center gap-2 shrink-0">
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

                {canMarkCompleted && (
                    <button
                        onClick={handleMarkCompleted}
                        disabled={isUpdating}
                        className="w-full flex justify-center items-center gap-2 text-indigo-700 bg-indigo-50 hover:bg-indigo-600 hover:text-white border border-indigo-200 px-4 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 shadow-sm"
                    >
                        {isUpdating ? (
                            <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                        ) : (
                            "Mark as Completed"
                        )}
                    </button>
                )}
            </div>
        </div>
    );
};

export default TaskCard;