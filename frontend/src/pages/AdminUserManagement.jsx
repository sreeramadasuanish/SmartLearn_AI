import { useState, useEffect } from "react";
import { Layout } from "../components/layout/Layout";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Users, UserPlus, Shield, Trash2, Edit2, Mail, User as UserIcon, X, Check } from "lucide-react";
import api from "../services/api";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { useAuth } from "../context/AuthContext";

export const AdminUserManagement = () => {
    const { user: authUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [formData, setFormData] = useState({ username: "", email: "", password: "", role: "STUDENT" });
    const [editingUser, setEditingUser] = useState(null);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const response = await api.get("/admin/users");
            setUsers(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            await api.post("/admin/users", formData);
            setShowCreateForm(false);
            setFormData({ username: "", email: "", password: "", role: "STUDENT" });
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.message || "Error creating user");
        }
    };

    const handleUpdateRole = async (userId, newRole) => {
        try {
            await api.put(`/admin/users/${userId}/role`, { role: newRole });
            setEditingUser(null);
            fetchUsers();
        } catch (error) {
            alert("Error updating role");
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            await api.delete(`/admin/users/${userId}`);
            fetchUsers();
        } catch (error) {
            alert(error.response?.data?.message || "Error deleting user");
        }
    };

    if (loading) return <Layout><div className="flex justify-center items-center h-96"><LoadingSpinner /></div></Layout>;

    return (
        <Layout>
            <div className="max-w-6xl mx-auto space-y-8 pb-20">
                <div className="flex justify-between items-center">
                    <div className="space-y-1">
                        <div className="flex items-center space-x-3 mb-2">
                            <div className="inline-flex items-center space-x-2 px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-[10px] font-bold uppercase tracking-[0.2em] ring-1 ring-rose-200">
                                <Shield size={10} />
                                <span>Admin Panel</span>
                            </div>
                        </div>
                        <h1 className="text-3xl font-black text-slate-900">User Management</h1>
                        <p className="text-slate-500 text-sm">Manage platform access, roles, and permissions.</p>
                    </div>
                    <Button onClick={() => setShowCreateForm(true)} className="rounded-xl shadow-lg">
                        <UserPlus size={18} className="mr-2" /> Create User
                    </Button>
                </div>

                {showCreateForm && (
                    <Card className="p-8 border-indigo-100 bg-indigo-50/30">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900">New User Account</h2>
                            <button onClick={() => setShowCreateForm(false)} className="text-slate-400 hover:text-slate-600"><X /></button>
                        </div>
                        <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Username</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                                    value={formData.username}
                                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Email</label>
                                <input
                                    type="email"
                                    required
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Password</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Role</label>
                                <select
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 bg-white"
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="STUDENT">Student</option>
                                    <option value="TEACHER">Teacher</option>
                                    <option value="ADMIN">Admin</option>
                                </select>
                            </div>
                            <div className="md:col-span-2 lg:col-span-4 flex justify-end">
                                <Button type="submit" className="rounded-xl px-8">Save User</Button>
                            </div>
                        </form>
                    </Card>
                )}

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">User</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="p-2 bg-slate-100 rounded-lg text-slate-400">
                                                <UserIcon size={20} />
                                            </div>
                                            <div>
                                                <div className="flex items-center space-x-2">
                                                    <div className="font-bold text-slate-900">{user.username}</div>
                                                    {user.id === authUser?.id && (
                                                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded border border-slate-200">Self</span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-slate-500 flex items-center">
                                                    <Mail size={12} className="mr-1" /> {user.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {editingUser === user.id ? (
                                            <div className="flex items-center space-x-2">
                                                <select
                                                    className="text-xs font-bold px-2 py-1 rounded-lg border border-indigo-200 outline-none focus:ring-2 focus:ring-indigo-500/10"
                                                    defaultValue={user.role}
                                                    onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                                                >
                                                    <option value="STUDENT">STUDENT</option>
                                                    <option value="TEACHER">TEACHER</option>
                                                    <option value="ADMIN">ADMIN</option>
                                                </select>
                                                <button onClick={() => setEditingUser(null)} className="text-slate-400"><X size={14} /></button>
                                            </div>
                                        ) : (
                                            <span onClick={() => setEditingUser(user.id)} className={`px-3 py-1 rounded-full text-[10px] font-black tracking-widest cursor-pointer hover:ring-2 ring-primary/20 transition-all ${user.role === 'ADMIN' ? 'bg-rose-100 text-rose-700' :
                                                user.role === 'TEACHER' ? 'bg-indigo-100 text-indigo-700' :
                                                    'bg-emerald-100 text-emerald-700'
                                                }`}>
                                                {user.role}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end space-x-1">
                                            <button
                                                onClick={() => setEditingUser(user.id)}
                                                className="p-2 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user.id)}
                                                className={`p-2 rounded-lg transition-colors ${user.id === authUser?.id
                                                        ? "text-slate-200 cursor-not-allowed"
                                                        : "text-rose-400 hover:bg-rose-50"
                                                    }`}
                                                disabled={user.id === authUser?.id}
                                                title={user.id === authUser?.id ? "You cannot delete your own account" : "Delete User"}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
};
