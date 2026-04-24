import { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { createRole, updateRole } from "../store/slices/roleSlice.js";
import { showToast } from "../utils/toastHelper.js";

const ALL_PERMISSIONS = [
    "create_project",
    "edit_project",
    "delete_project",
    "view_roles",
    "create_role",
    "update_role",
    "assign_role",
    "create_task",
    "edit_task",
    "delete_task"
];

const RoleModal = ({ isOpen, onClose, roleToEdit }) => {
    const dispatch = useDispatch();
    const [name, setName] = useState("");
    const [permissions, setPermissions] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (roleToEdit) {
            setName(roleToEdit.name || "");
            setPermissions(roleToEdit.permissions || []);
        } else {
            setName("");
            setPermissions([]);
        }
    }, [roleToEdit, isOpen]);

    const togglePermission = (perm) => {
        setPermissions((prev) =>
            prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            showToast("Role name is required", "error");
            return;
        }
        setSubmitting(true);
        try {
            if (roleToEdit) {
                await dispatch(updateRole({ id: roleToEdit._id, name, permissions })).unwrap();
                showToast("Role updated successfully", "success");
            } else {
                await dispatch(createRole({ name, permissions })).unwrap();
                showToast("Role created successfully", "success");
            }
            onClose();
        } catch (error) {
            showToast(error, "error");
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-900/20 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col max-h-[85vh]">
                <div className="flex items-center justify-between px-8 pt-8 pb-4 shrink-0">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            {roleToEdit ? "Edit Role" : "Create New Role"}
                        </h2>
                        <p className="text-slate-500 text-sm mt-0.5">
                            {roleToEdit
                                ? "Update role name and permissions."
                                : "Define a new role with specific permissions."}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 font-medium transition-colors duration-200 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-lg leading-none"
                    >
                        x
                    </button>
                </div>

                <div className="overflow-y-auto pr-2 px-8 pb-8 flex-1">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-slate-600 text-xs font-semibold tracking-wide uppercase">
                                Role Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                placeholder="e.g. manager, developer"
                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 text-sm placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
                            />
                        </div>

                        <div className="flex flex-col gap-3">
                            <label className="text-slate-600 text-xs font-semibold tracking-wide uppercase">
                                Permissions
                            </label>
                            <div className="grid grid-cols-2 gap-2">
                                {ALL_PERMISSIONS.map((perm) => {
                                    const checked = permissions.includes(perm);
                                    return (
                                        <label
                                            key={perm}
                                            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border cursor-pointer transition-all duration-150 ${
                                                checked
                                                    ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                                                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => togglePermission(perm)}
                                                className="accent-indigo-600 w-3.5 h-3.5"
                                            />
                                            <span className="text-xs font-mono font-medium">{perm}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={onClose}
                                className="text-sm font-medium text-slate-600 hover:text-slate-900 px-4 py-2.5 rounded-lg hover:bg-slate-100 transition-all duration-200"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="text-sm text-white font-semibold px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
                            >
                                {submitting ? (
                                    <span className="flex items-center gap-2">
                                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                        {roleToEdit ? "Saving..." : "Creating..."}
                                    </span>
                                ) : (
                                    roleToEdit ? "Save Changes" : "Create Role"
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default RoleModal;