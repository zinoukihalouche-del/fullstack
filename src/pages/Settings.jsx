import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { User, Lock, Mail, ShieldCheck, Building2 } from "lucide-react";
import toast from "react-hot-toast";
import { login } from "../features/authSlice";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

const roleLabels = {
    ADMIN: "ADMINISTRATEUR",
    INTERVENANT: "INTERVENANT",
    USER: "UTILISATEUR",
};

const roleStyles = {
    ADMIN: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    INTERVENANT: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    USER: "bg-zinc-100 text-zinc-600 dark:bg-zinc-500/10 dark:text-zinc-400",
};

const Settings = () => {
    const user = useSelector((state) => state.auth.user);
    const dispatch = useDispatch();

    const [profileData, setProfileData] = useState({
        nom: user?.nom || "",
        prenom: user?.prenom || "",
        email: user?.email || "",
        pole: user?.pole || "",
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

    const getInitials = () => {
        const nom = user?.nom?.charAt(0) || "";
        const prenom = user?.prenom?.charAt(0) || "";
        return (prenom + nom).toUpperCase();
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            setIsUpdatingProfile(true);
            const res = await fetch(`${API}/users/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify(profileData),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Erreur lors de la mise à jour");

            // Update Redux + localStorage with new info
            const updatedUser = { ...user, ...profileData };
            dispatch(login.fulfilled(updatedUser, "", {}));
            localStorage.setItem("user", JSON.stringify(updatedUser));

            toast.success("Profil mis à jour avec succès !");
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsUpdatingProfile(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error("Les nouveaux mots de passe ne correspondent pas");
        }

        try {
            setIsUpdatingPassword(true);
            const res = await fetch(`${API}/users/password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`,
                },
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Erreur lors du changement");

            toast.success("Mot de passe modifié avec succès !");
            setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 p-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mon Compte</h1>
                <p className="text-gray-500 dark:text-zinc-400">Gérez votre sécurité et consultez vos informations personnelles.</p>
            </div>

            {/* AVATAR CARD */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm flex items-center gap-5">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 font-bold text-xl border-2 border-white dark:border-zinc-900 shadow-sm">
                    {getInitials()}
                </div>
                <div>
                    <p className="text-lg font-bold text-zinc-900 dark:text-white">
                        {user?.prenom} {user?.nom}
                    </p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{user?.pole || "—"}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${roleStyles[user?.role]}`}>
                        {roleLabels[user?.role] || user?.role}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* PROFILE SECTION */}
                <div className="md:col-span-1">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <User size={20} className="text-blue-500" />
                        Profil
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">Consultez vos informations personnelles.</p>
                </div>

                <div className="md:col-span-2">
                    <form className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Nom</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={profileData.nom}
                                        disabled
                                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 text-sm outline-none cursor-not-allowed"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Prénom</label>
                                <div className="relative">
                                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        value={profileData.prenom}
                                        disabled
                                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 text-sm outline-none cursor-not-allowed"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Adresse E-mail</label>
                            <div className="relative">
                                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="email"
                                    value={profileData.email}
                                    disabled
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 text-sm outline-none cursor-not-allowed"
                                    required
                                />
                            </div>
                        </div>
                    </form>
                </div>

                {/* PASSWORD SECTION */}
                <div className="md:col-span-1">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Lock size={20} className="text-blue-500" />
                        Sécurité
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">Changez votre mot de passe pour sécuriser votre compte.</p>
                </div>

                <div className="md:col-span-2">
                    <form onSubmit={handleChangePassword} className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Mot de passe actuel</label>
                            <div className="relative">
                                <ShieldCheck size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="password"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Nouveau mot de passe</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="password"
                                        value={passwordData.newPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Confirmer le mot de passe</label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="password"
                                        value={passwordData.confirmPassword}
                                        onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-2">
                            <button
                                type="submit"
                                disabled={isUpdatingPassword}
                                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition font-medium disabled:opacity-70"
                            >
                                {isUpdatingPassword ? "Modification..." : "Changer le mot de passe"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Settings;