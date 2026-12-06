import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import {
    Search,
    Pencil,
    Users as UsersIcon,
    Shield,
    User,
    Plus,
    MoreVertical,
    Mail,
    UserPlus,
    X,
    Filter,
    Trash2,
    Key
} from "lucide-react";

import toast from "react-hot-toast";


const roleLabels = {
    ADMIN: "ADMINISTRATEUR",
    INTERVENANT: "INTERVENANT",
    USER: "UTILISATEUR",
};

const roleStyles = {
    ADMIN: "bg-red-50 text-red-600 border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20",
    INTERVENANT: "bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20",
    USER: "bg-zinc-50 text-zinc-600 border-zinc-100 dark:bg-zinc-500/10 dark:text-zinc-400 dark:border-zinc-500/20",
};

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

const Users = () => {
    const { user: currentUser } = useSelector((state) => state.auth);

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [resettingUser, setResettingUser] = useState(null);
    const [newPassword, setNewPassword] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);


    const [form, setForm] = useState({
        nom: "",
        prenom: "",
        email: "",
        motDePasse: "",
        role: "USER",
        pole: "",
    });

    const fetchUsers = async () => {
        try {
            const res = await fetch(`${API}/users`, {
                headers: { Authorization: `Bearer ${getToken()}` },
            });
            const data = await res.json();
            if (data.status === "success") setUsers(data.data);
        } catch {
            toast.error("Erreur lors du chargement des utilisateurs");
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    if (currentUser?.role !== "ADMIN") {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
                <div className="w-16 h-16 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-4">
                    <Shield size={32} />
                </div>
                <h1 className="text-xl font-bold text-zinc-900 dark:text-white">Accès Refusé</h1>
                <p className="text-zinc-500 dark:text-zinc-400 max-w-xs mt-2">
                    Désolé, vous n'avez pas les permissions nécessaires pour accéder à la gestion des utilisateurs.
                </p>
            </div>
        );
    }

    const handleCreate = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch(`${API}/users/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.message || "Erreur lors de la création");
                return;
            }
            toast.success("Utilisateur créé avec succès");
            setIsCreateModalOpen(false);
            setForm({ nom: "", prenom: "", email: "", motDePasse: "", role: "USER", pole: "" });
            fetchUsers();
        } catch {
            toast.error("Erreur de connexion au serveur");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditSave = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await fetch(`${API}/users/${editingUser.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify({
                    nom: editingUser.nom,
                    prenom: editingUser.prenom,
                    email: editingUser.email,
                    role: editingUser.role,
                    pole: editingUser.pole,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.message || "Erreur lors de la mise à jour");
                return;
            }
            toast.success("Utilisateur mis à jour");
            setEditingUser(null);
            fetchUsers();
        } catch {
            toast.error("Erreur de connexion au serveur");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!newPassword) return toast.error("Veuillez saisir un mot de passe");
        setIsSubmitting(true);
        try {
            const res = await fetch(`${API}/users/${resettingUser.id}/reset-password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify({ newPassword }),
            });
            const data = await res.json();
            if (!res.ok) {
                toast.error(data.message || "Erreur lors de la réinitialisation");
                return;
            }
            toast.success("Mot de passe réinitialisé avec succès");
            setResettingUser(null);
            setNewPassword("");
        } catch {
            toast.error("Erreur de connexion au serveur");
        } finally {
            setIsSubmitting(false);
        }
    };


    const handleDelete = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;
    try {
        const res = await fetch(`${API}/users/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${getToken()}` },
        });
        const data = await res.json();
        if (!res.ok) {
            toast.error(data.message || "Erreur lors de la suppression");
            return;
        }
        toast.success("Utilisateur supprimé");
        fetchUsers();
    } catch {
        toast.error("Erreur de connexion au serveur");
    }
};

    const filteredUsers = useMemo(() => {
        return users.filter((u) => {
            const fullName = `${u.nom} ${u.prenom}`.toLowerCase();
            const matchesSearch =
                fullName.includes(search.toLowerCase()) ||
                u.email.toLowerCase().includes(search.toLowerCase());
            const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const stats = {
        total: users.length,
        admins: users.filter((u) => u.role === "ADMIN").length,
        intervenants: users.filter((u) => u.role === "INTERVENANT").length,
        users: users.filter((u) => u.role === "USER").length,
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 p-4 md:p-6 lg:p-8">

            {/* HEADER */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
                        Gestion des Utilisateurs
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                        Pilotez les accès, rôles et permissions de votre organisation.
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-lg shadow-blue-500/20 transition-all font-semibold text-sm active:scale-95"
                >
                    <Plus size={18} />
                    Nouvel Utilisateur
                </button>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total Utilisateurs", value: stats.total, icon: UsersIcon, color: "text-blue-500", bg: "bg-blue-500/10" },
                    { label: "Administrateurs", value: stats.admins, icon: Shield, color: "text-red-500", bg: "bg-red-500/10" },
                    { label: "Intervenants", value: stats.intervenants, icon: UserPlus, color: "text-amber-500", bg: "bg-amber-500/10" },
                    { label: "Utilisateurs standards", value: stats.users, icon: User, color: "text-emerald-500", bg: "bg-emerald-500/10" },
                ].map((card, i) => (
                    <div key={i} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`${card.bg} ${card.color} p-2.5 rounded-xl`}>
                                <card.icon size={20} />
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{card.label}</p>
                            <p className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{card.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* FILTERS & SEARCH */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:max-w-md group">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-blue-500 transition-colors" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Rechercher par nom ou email..."
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                    />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-48">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm appearance-none"
                        >
                            <option value="ALL">Tous les rôles</option>
                            <option value="ADMIN">Administrateur</option>
                            <option value="INTERVENANT">Intervenant</option>
                            <option value="USER">Utilisateur</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* USERS TABLE */}
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 text-xs uppercase font-bold tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Utilisateur</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Pôle</th>
                                <th className="px-6 py-4">Rôle</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-zinc-500 dark:text-zinc-400">
                                        <div className="flex flex-col items-center gap-2">
                                            <Search size={32} className="text-zinc-300 mb-2" />
                                            <p className="font-medium">Aucun utilisateur trouvé</p>
                                            <p className="text-xs">Essayez d'ajuster vos critères de recherche.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 font-bold border-2 border-white dark:border-zinc-900 shadow-sm">
                                                    {u.nom.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{u.prenom} {u.nom}</p>
                                                    <p className="text-xs text-zinc-500">ID: {u.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
                                                <Mail size={14} />
                                                <span className="text-sm">{u.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-zinc-600 dark:text-zinc-400">{u.pole || "—"}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${roleStyles[u.role]}`}>
                                                {roleLabels[u.role] || u.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => setEditingUser(u)}
                                                    className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-all"
                                                    title="Modifier"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    onClick={() => setResettingUser(u)}
                                                    className="p-2 text-zinc-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10 rounded-lg transition-all"
                                                    title="Réinitialiser le mot de passe"
                                                >
                                                    <Key size={16} />
                                                </button>
                                                <button  onClick={() => handleDelete(u.id)}
                                                  className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                   title="Supprimer"
                                                          >
                                                           <Trash2 size={16} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* CREATE MODAL */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-200 p-4">
                    <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Nouvel Utilisateur</h3>
                                <button onClick={() => setIsCreateModalOpen(false)} className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Nom</label>
                                        <input
                                            value={form.nom}
                                            onChange={(e) => setForm({ ...form, nom: e.target.value })}
                                            placeholder="Dupont"
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Prénom</label>
                                        <input
                                            value={form.prenom}
                                            onChange={(e) => setForm({ ...form, prenom: e.target.value })}
                                            placeholder="Jean"
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Adresse E-mail</label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        placeholder="jean.dupont@entreprise.com"
                                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Mot de passe</label>
                                    <input
                                        type="password"
                                        value={form.motDePasse}
                                        onChange={(e) => setForm({ ...form, motDePasse: e.target.value })}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Rôle</label>
                                        <select
                                            value={form.role}
                                            onChange={(e) => setForm({ ...form, role: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        >
                                            <option value="USER">Utilisateur</option>
                                            <option value="INTERVENANT">Intervenant</option>
                                            <option value="ADMIN">Administrateur</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Pôle</label>
                                        <select
                                            value={form.pole}
                                            onChange={(e) => setForm({ ...form, pole: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        >
                                            <option value="">Sélectionner un pôle</option>
                                            <option value="Support">Fonction Support</option>
                                            <option value="Technique">Technique</option>
                                            <option value="Commercial">Commercial</option>
                                            <option value="Management">Management</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsCreateModalOpen(false)}
                                        className="flex-1 px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-semibold text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-70"
                                    >
                                        {isSubmitting ? "Création..." : "Créer l'utilisateur"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT MODAL */}
            {editingUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-200 p-4">
                    <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Modifier l'Utilisateur</h3>
                                <button onClick={() => setEditingUser(null)} className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleEditSave} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Nom</label>
                                        <input
                                            value={editingUser.nom}
                                            onChange={(e) => setEditingUser({ ...editingUser, nom: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Prénom</label>
                                        <input
                                            value={editingUser.prenom}
                                            onChange={(e) => setEditingUser({ ...editingUser, prenom: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Adresse E-mail</label>
                                    <input
                                        type="email"
                                        value={editingUser.email}
                                        onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Rôle</label>
                                        <select
                                            value={editingUser.role}
                                            onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        >
                                            <option value="USER">Utilisateur</option>
                                            <option value="INTERVENANT">Intervenant</option>
                                            <option value="ADMIN">Administrateur</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Pôle</label>
                                        <select
                                            value={editingUser.pole || ""}
                                            onChange={(e) => setEditingUser({ ...editingUser, pole: e.target.value })}
                                            className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        >
                                            <option value="">Sélectionner un pôle</option>
                                            <option value="Support">Fonction Support</option>
                                            <option value="Technique">Technique</option>
                                            <option value="Commercial">Commercial</option>
                                            <option value="Management">Management</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setEditingUser(null)}
                                        className="flex-1 px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-semibold text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-blue-500/20 transition-all active:scale-[0.98] disabled:opacity-70"
                                    >
                                        {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* RESET PASSWORD MODAL */}
            {resettingUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm animate-in fade-in duration-200 p-4">
                    <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Réinitialiser le mot de passe</h3>
                                    <p className="text-xs text-zinc-500 mt-1">Pour {resettingUser.prenom} {resettingUser.nom}</p>
                                </div>
                                <button onClick={() => { setResettingUser(null); setNewPassword(""); }} className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                    <X size={20} />
                                </button>
                            </div>
                            <form onSubmit={handleResetPassword} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">Nouveau mot de passe</label>
                                    <input
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                                        required
                                        autoFocus
                                    />
                                </div>
                                <div className="pt-4 flex gap-3">
                                    <button
                                        type="button"
                                        onClick={() => { setResettingUser(null); setNewPassword(""); }}
                                        className="flex-1 px-4 py-2.5 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-semibold text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="flex-1 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-sm shadow-lg shadow-amber-500/20 transition-all active:scale-[0.98] disabled:opacity-70"
                                    >
                                        {isSubmitting ? "Réinitialisation..." : "Réinitialiser"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};


export default Users;