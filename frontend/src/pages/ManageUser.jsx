import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsers, updateUserRole } from "../store/slices/userSlice.js";
import { fetchRoles, deleteRole } from "../store/slices/roleSlice.js";
import RoleModal from "../components/RoleModal.jsx";
import { showToast } from "../utils/toastHelper.js";

const ManageUsers = () => {
    const dispatch = useDispatch();
    const { user: currentUser } = useSelector((state) => state.auth);
    const { users, isLoading: usersLoading, error: usersError } = useSelector((state) => state.users);
    const { roles, isLoading: rolesLoading } = useSelector((state) => state.roles);

    const permissions = currentUser?.role?.permissions || [];
    const canCreateRole = permissions.includes("create_role");
    const canUpdateRole = permissions.includes("update_role");
    const canAssignRole = permissions.includes("assign_role");

    const [activeTab, setActiveTab] = useState("users");
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState(null);
    const [pendingRoles, setPendingRoles] = useState({});
    const [updatingIds, setUpdatingIds] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        dispatch(fetchUsers());
        dispatch(fetchRoles());
    }, [dispatch]);

    const handleRetry = () => {
        dispatch(fetchUsers());
        dispatch(fetchRoles());
    };

    const handleSelectChange = (userId, roleId) => {
        setPendingRoles((prev) => ({ ...prev, [userId]: roleId }));
    };

    const handleConfirmRoleChange = async (userId) => {
        const newRoleId = pendingRoles[userId];
        if (!newRoleId) return;
        setUpdatingIds((prev) => [...prev, userId]);
        try {
            await dispatch(updateUserRole({ id: userId, role: newRoleId })).unwrap();
            showToast("User role updated successfully", "success");
            setPendingRoles((prev) => {
                const updated = { ...prev };
                delete updated[userId];
                return updated;
            });
        } catch (err) {
            showToast(err, "error");
        } finally {
            setUpdatingIds((prev) => prev.filter((id) => id !== userId));
        }
    };

    const handleDeleteRole = async (roleId) => {
        if (window.confirm("Are you sure you want to delete this role? This action cannot be undone.")) {
            try {
                await dispatch(deleteRole(roleId)).unwrap();
                showToast("Role deleted successfully", "success");
            } catch (err) {
                showToast(err, "error");
            }
        }
    };

    const handleOpenCreateModal = () => {
        setSelectedRole(null);
        setIsRoleModalOpen(true);
    };

    const handleOpenEditModal = (role) => {
        setSelectedRole(role);
        setIsRoleModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsRoleModalOpen(false);
        setSelectedRole(null);
    };

    const filteredUsers = users.filter((u) =>
        u.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredRoles = roles.filter((r) =>
        r.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Roles & User Management</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Manage team members, assign roles, and configure workspace permissions.
                    </p>
                </div>
                {activeTab === "roles" && canCreateRole && (
                    <button
                        onClick={handleOpenCreateModal}
                        className="text-sm text-white font-semibold px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                    >
                        Create New Role
                    </button>
                )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex gap-1 bg-slate-100 border border-slate-200 p-1 rounded-xl w-fit">
                    {["users", "roles"].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => {
                                setActiveTab(tab);
                                setSearchTerm("");
                            }}
                            className={`px-6 py-2 text-sm font-semibold rounded-lg capitalize transition-all duration-300 ${
                                activeTab === tab
                                    ? "bg-white text-slate-900 shadow-sm border border-slate-200 transform scale-100"
                                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                            }`}
                        >
                            {tab === "users" ? "Users" : "Roles"}
                        </button>
                    ))}
                </div>

                <div className="relative w-full sm:w-72">
                    <input
                        type="text"
                        placeholder={`Search ${activeTab}...`}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-all duration-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
                    />
                </div>
            </div>

            {activeTab === "users" && (
                <div className="animate-[fadeIn_0.3s_ease-in-out]">
                    {usersLoading && (
                        <div className="flex items-center justify-center py-20">
                            <span className="w-8 h-8 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
                        </div>
                    )}

                    {!usersLoading && usersError && (
                        <div className="bg-red-50 border border-red-200 rounded-xl px-6 py-5 flex items-center justify-between gap-4 shadow-sm">
                            <div>
                                <p className="text-sm font-bold text-red-700 mb-0.5">Failed to load users</p>
                                <p className="text-sm text-red-500">{usersError}</p>
                            </div>
                            <button
                                onClick={handleRetry}
                                className="shrink-0 text-sm text-white font-semibold px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {!usersLoading && !usersError && filteredUsers.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-slate-200 rounded-xl shadow-sm">
                            <div className="w-12 h-1 rounded-full bg-indigo-200 mb-4" />
                            <p className="text-slate-900 font-bold text-lg mb-1">No users found</p>
                            <p className="text-slate-500 text-sm">
                                {searchTerm ? "Try adjusting your search criteria." : "No registered users exist in the workspace yet."}
                            </p>
                        </div>
                    )}

                    {!usersLoading && !usersError && filteredUsers.length > 0 && (
                        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                            <div className="grid grid-cols-12 px-6 py-3.5 bg-slate-50 border-b border-slate-200">
                                <span className="col-span-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User Details</span>
                                <span className="col-span-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</span>
                                <span className="col-span-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Assign Role</span>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {filteredUsers.map((user) => {
                                    const hasPending = pendingRoles[user._id] !== undefined && pendingRoles[user._id] !== (user.role?._id || "");
                                    const isUpdating = updatingIds.includes(user._id);
                                    const isSelf = user._id === currentUser?._id;

                                    return (
                                        <div
                                            key={user._id}
                                            className="grid grid-cols-12 items-center px-6 py-4 hover:bg-indigo-50/30 transition-all duration-200"
                                        >
                                            <div className="col-span-4 pr-4">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-sm font-bold text-slate-900">{user.fullName}</p>
                                                    {isSelf && (
                                                        <span className="text-[10px] font-bold tracking-wider uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                                                            You
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs font-medium text-slate-400 mt-0.5">@{user.username}</p>
                                            </div>
                                            <div className="col-span-4 pr-4">
                                                <p className="text-sm font-medium text-slate-600">{user.email}</p>
                                            </div>
                                            <div className="col-span-4">
                                                <div className={`flex items-center gap-2 p-1.5 rounded-xl border transition-all duration-300 ${
                                                    isSelf
                                                        ? "bg-slate-50 border-slate-100 opacity-80"
                                                        : hasPending
                                                            ? "bg-indigo-50 border-indigo-200 shadow-sm"
                                                            : "bg-white border-slate-200 hover:border-indigo-300"
                                                }`}>
                                                    <select
                                                        defaultValue={user.role?._id || ""}
                                                        onChange={(e) => handleSelectChange(user._id, e.target.value)}
                                                        disabled={rolesLoading || isUpdating || !canAssignRole || isSelf}
                                                        className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold outline-none transition-all duration-200 ${
                                                            isSelf || !canAssignRole
                                                                ? "bg-transparent text-slate-400 cursor-not-allowed"
                                                                : hasPending
                                                                    ? "bg-indigo-50 text-indigo-700 cursor-pointer"
                                                                    : "bg-white text-slate-700 cursor-pointer"
                                                        }`}
                                                    >
                                                        <option value="" disabled>Select role</option>
                                                        {roles.map((role) => (
                                                            <option key={role._id} value={role._id}>
                                                                {role.name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    
                                                    {hasPending && canAssignRole && !isSelf && (
                                                        <button
                                                            onClick={() => handleConfirmRoleChange(user._id)}
                                                            disabled={isUpdating}
                                                            className="shrink-0 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wide transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                                        >
                                                            {isUpdating ? (
                                                                <span className="flex items-center gap-2">
                                                                    <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                                                </span>
                                                            ) : (
                                                                "Save"
                                                            )}
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {activeTab === "roles" && (
                <div className="animate-[fadeIn_0.3s_ease-in-out]">
                    {rolesLoading && (
                        <div className="flex items-center justify-center py-20">
                            <span className="w-8 h-8 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
                        </div>
                    )}

                    {!rolesLoading && filteredRoles.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-24 text-center bg-white border border-slate-200 rounded-xl shadow-sm">
                            <div className="w-12 h-1 rounded-full bg-indigo-200 mb-4" />
                            <p className="text-slate-900 font-bold text-lg mb-1">No roles found</p>
                            <p className="text-slate-500 text-sm">
                                {searchTerm ? "Try adjusting your search criteria." : "Create your first role to manage permissions."}
                            </p>
                        </div>
                    )}

                    {!rolesLoading && filteredRoles.length > 0 && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {filteredRoles.map((role) => {
                                const isSystemAdmin = role.name?.toLowerCase() === "admin";
                                // Check if this specific role _id is currently assigned to any user
                                const isAssigned = users.some((u) => u.role?._id === role._id);

                                return (
                                    <div
                                        key={role._id}
                                        className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-lg hover:border-indigo-300 transition-all duration-300 transform hover:-translate-y-1 flex flex-col gap-5"
                                    >
                                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-slate-900 font-bold text-lg capitalize tracking-tight">
                                                    {role.name}
                                                </h3>
                                                {isSystemAdmin && (
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-full shadow-sm">
                                                        System Locked
                                                    </span>
                                                )}
                                            </div>
                                            {!isSystemAdmin && canUpdateRole && (
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleOpenEditModal(role)}
                                                        className="text-sm font-bold text-indigo-600 hover:text-white px-4 py-2 rounded-lg hover:bg-indigo-600 transition-all duration-200 shadow-sm border border-indigo-100 hover:border-transparent"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => !isAssigned && handleDeleteRole(role._id)}
                                                        disabled={isAssigned}
                                                        title={isAssigned ? "Cannot delete role assigned to users" : "Delete Role"}
                                                        className={`text-sm font-bold px-4 py-2 rounded-lg transition-all duration-200 shadow-sm border ${
                                                            isAssigned
                                                                ? "bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed opacity-80"
                                                                : "text-red-600 hover:text-white border-red-100 hover:bg-red-600 hover:border-transparent"
                                                        }`}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex-1">
                                            {role.permissions && role.permissions.length > 0 ? (
                                                <div className="flex flex-wrap gap-2">
                                                    {role.permissions.map((perm) => (
                                                        <span
                                                            key={perm}
                                                            className="text-xs font-medium font-mono text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md"
                                                        >
                                                            {perm}
                                                        </span>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-400 italic">No permissions assigned.</p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            <RoleModal
                isOpen={isRoleModalOpen}
                onClose={handleCloseModal}
                roleToEdit={selectedRole}
            />
        </div>
    );
};

export default ManageUsers;