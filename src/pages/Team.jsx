import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Search, Mail, ShieldCheck, Network, Users as UsersIcon } from "lucide-react";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

const roleLabels = {
    ADMIN: "Administrateur",
    INTERVENANT: "Intervenant",
    USER: "Utilisateur",
};

const Team = () => {
    const { user: currentUser } = useSelector((state) => state.auth);
    const [searchTerm, setSearchTerm] = useState("");
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTeam = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${API}/users?poleOnly=true`, {
                    headers: { Authorization: `Bearer ${getToken()}` },
                });
                const data = await res.json();
                if (data.status === "success") setTeam(data.data);
            } catch (error) {
                console.error("Erreur lors du chargement de l'équipe", error);
                setTeam([]);
            } finally {
                setLoading(false);
            }
        };

        fetchTeam();
    }, []);

    const filteredTeam = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();
        return team.filter((member) => {
            const fullName = `${member.prenom || ""} ${member.nom || ""}`.toLowerCase();
            const email = (member.email || "").toLowerCase();
            const role = (roleLabels[member.role] || member.role || "").toLowerCase();
            return !term || fullName.includes(term) || email.includes(term) || role.includes(term);
        });
    }, [team, searchTerm]);

    const initials = (member) =>
        `${member.prenom?.[0] || ""}${member.nom?.[0] || ""}`.toUpperCase();

    return (
        <div className="max-w-5xl mx-auto space-y-8 p-6 md:p-10">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <div className="flex items-center gap-2 text-[#005DAA] font-bold text-sm uppercase tracking-wider mb-2">
                        <Network size={18} />
                        Algérie Télécom
                    </div>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">
                        Mon équipe
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-lg">
                        Membres du pôle {currentUser?.pole || "non défini"}.
                    </p>
                </div>

                <div className="relative w-full md:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 w-4 h-4" />
                    <input
                        placeholder="Rechercher un membre..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-[#005DAA]/20 focus:border-[#005DAA] transition-all"
                    />
                </div>
            </div>

            {loading ? (
                <div className="py-16 text-center text-zinc-500">Chargement de l'équipe...</div>
            ) : filteredTeam.length === 0 ? (
                <div className="py-16 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
                    <UsersIcon className="mx-auto mb-3 text-zinc-400" size={32} />
                    <p className="font-semibold text-zinc-700 dark:text-zinc-300">Aucun membre trouvé</p>
                    <p className="text-sm text-zinc-500 mt-1">
                        {searchTerm ? "Essayez une autre recherche." : "Aucun utilisateur n'est affecté à ce pôle."}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filteredTeam.map((member) => (
                        <div
                            key={member.id}
                            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-5">
                                    <div className="w-16 h-16 rounded-full bg-[#005DAA]/10 text-[#005DAA] flex items-center justify-center text-xl font-bold">
                                        {initials(member)}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
                                            {member.prenom} {member.nom}
                                        </h3>
                                        <p className="text-[#005DAA] text-sm font-semibold">
                                            {roleLabels[member.role] || member.role}
                                        </p>
                                    </div>
                                </div>
                                <ShieldCheck size={20} className="text-emerald-500" />
                            </div>

                            <div className="space-y-4">
                                <div className="text-xs font-medium text-zinc-400 uppercase tracking-widest border-b border-zinc-100 dark:border-zinc-800 pb-2">
                                    Contact Professionnel
                                </div>
                                <a
                                    href={`mailto:${member.email}`}
                                    className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400 hover:text-[#005DAA] transition-colors"
                                >
                                    <Mail size={16} />
                                    {member.email}
                                </a>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                                    {member.pole || "Pôle non défini"}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Team;