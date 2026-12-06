import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { Plus, Search, FolderOpen } from "lucide-react";
import ProjectCard from "../components/ProjectCard";
import CreateProjectDialog from "../components/CreateProjectDialog";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

export default function Procedure() {
    const [searchParams] = useSearchParams();
    const poleParam = searchParams.get("pole");

    const user = useSelector((state) => state?.auth?.user);
    const role = user?.role || "VISITOR";
    const isVisitor = role === "VISITOR" || !user;
    const isAdminOrIntervenant = role === "ADMIN" || role === "INTERVENANT";

    const [allItems, setAllItems] = useState([]);
    const [filteredProjects, setFilteredProjects] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [filters, setFilters] = useState({
        pole: poleParam || "ALL",
    });

    // ── Fetch all data from MySQL ────────────────────────────
    const fetchAll = async () => {
        try {
            const headers = { Authorization: `Bearer ${getToken()}` };

            // Published procedures — visible to everyone
            const proceduresRes = await fetch(`${API}/procedures`);
            const proceduresData = await proceduresRes.json();
            let procedures = (proceduresData.data || []).map(p => ({
                ...p,
                status: "DIFFUSED",
            }));

            if (role === "USER" && user?.email) {
                procedures = procedures.filter(p => p.creator?.email === user.email || p.user?.email === user.email);
            }

            let combined = [...procedures];

            if (user && !isVisitor) {
                // Pending fdbs
                const fdbRes = await fetch(`${API}/procedures/fdb`, { headers });
                const fdbData = await fdbRes.json();
                const fdbs = (fdbData.data || []).filter(r => 
                    isAdminOrIntervenant || (user?.email && (r.creator?.email === user.email || r.user?.email === user.email))
                );

                const fdbsFormatted = fdbs.map(r => ({
                    ...r,
                    status: "PENDING",
                    progress: 0,
                }));

                // Active projects (approved fdbs)
                const projetsRes = await fetch(`${API}/procedures/projets`, { headers });
                const projetsData = await projetsRes.json();
                const projets = (projetsData.data || []).filter(p => 
                    isAdminOrIntervenant || (user?.email && (p.creator?.email === user.email || p.user?.email === user.email))
                );

                combined = [...procedures, ...fdbsFormatted, ...projets];
            }

            setAllItems(combined);
        } catch (err) {
            console.error("Erreur chargement:", err);
        }
    };

    useEffect(() => {
        fetchAll();
    }, [user]);

    // ── Filter logic ─────────────────────────────────────────
    useEffect(() => {
        let filtered = [...allItems];

        if (searchTerm) {
            filtered = filtered.filter(
                (item) =>
                    item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    item.description?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (filters.pole !== "ALL") {
            filtered = filtered.filter((item) => item.pole === filters.pole);
        }

        setFilteredProjects(filtered);
    }, [allItems, searchTerm, filters]);

    return (
        <div className="space-y-6 max-w-6xl mx-auto">

            {/* HEADER */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-1">
                        Procédures
                    </h1>
                    <p className="text-gray-500 dark:text-zinc-400 text-sm">
                        {isVisitor
                            ? "Consultez les procédures disponibles"
                            : "Gérez et suivez vos procédures"}
                    </p>
                </div>

                {role === "USER" && (
                    <button
                        onClick={() => setIsDialogOpen(true)}
                        className="flex items-center px-5 py-2 text-sm rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:opacity-90 transition"
                    >
                        <Plus className="size-4 mr-2" />
                        Créer une fiche de besoin
                    </button>
                )}

                <CreateProjectDialog
                    isDialogOpen={isDialogOpen}
                    setIsDialogOpen={setIsDialogOpen}
                    onCreated={fetchAll}
                />
            </div>

            {/* SEARCH + FILTERS */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Rechercher une procédure..."
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white text-sm outline-none focus:outline-none focus:ring-0 focus:border-gray-300"
                    />
                </div>

                <select
                    value={filters.pole}
                    onChange={(e) => setFilters({ ...filters, pole: e.target.value })}
                    className="px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white text-sm outline-none"
                >
                    <option value="ALL">Tous les pôles</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Technique">Technique</option>
                    <option value="Management">Management</option>
                    <option value="Support">Fonction Support</option>
                </select>
            </div>

            {/* GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.length === 0 ? (
                    <div className="col-span-full text-center py-16">
                        <FolderOpen className="w-12 h-12 mx-auto text-gray-400" />
                        <p className="mt-4 text-sm text-gray-500">
                            Aucune procédure disponible
                        </p>
                    </div>
                ) : (
                    filteredProjects.map((project) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            disabled={!isAdminOrIntervenant && project.status !== "DIFFUSED"}
                        />
                    ))
                )}
            </div>

        </div>
    );
}