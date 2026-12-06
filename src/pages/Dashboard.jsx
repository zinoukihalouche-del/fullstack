import { Check, X, Pencil, Send, Mail, User as UserIcon, Search } from "lucide-react";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import GrilleStatistiques from "../components/StatsGrid";
import CreateProjectDialog from "../components/CreateProjectDialog";
import ProjectCard from "../components/ProjectCard";
import EditRequestDialog from "../components/EditRequestDialog";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const recupererJeton = () => localStorage.getItem("token");

const TableauDeBord = () => {
    const utilisateur = useSelector((state) => state?.auth?.user);
    const role = utilisateur?.role || "USER";

    const estAdmin = role === "ADMIN";
    const estIntervenant = role === "INTERVENANT";
    const peutGerer = estAdmin || estIntervenant;
    const estSuperAdmin = estAdmin &&
        utilisateur?.email?.toLowerCase() === "admin@test.com" &&
        utilisateur?.pole?.toLowerCase() === "rh";

    const [dialogueOuvert, setDialogueOuvert] = useState(false);
    const [editionOuverte, setEditionOuverte] = useState(false);
    const [demandeSelectionnee, setDemandeSelectionnee] = useState(null);
    const [estEnDiffusion, setEstEnDiffusion] = useState(false);

    const [fdbs, setFdbs] = useState([]);
    const [projets, setProjets] = useState([]);
    const [procedures, setProcedures] = useState([]);
    const [demandeRecherche, setDemandeRecherche] = useState("");

    const activeProjets = projets.filter((p) => p.status !== 'DIFFUSED');
    const fdbsFiltres = fdbs.filter((item) => {
        const recherche = demandeRecherche.trim().toLowerCase();
        if (!recherche) return true;
        return [
            item.name,
            item.pole,
            item.typeDemande,
            item.user?.prenom,
            item.user?.nom,
            item.user?.email,
        ].some((value) => String(value || "").toLowerCase().includes(recherche));
    });

    const recupererFdbs = async () => {
        try {
            const res = await fetch(`${API}/procedures/fdb`, {
                headers: { Authorization: `Bearer ${recupererJeton()}` },
            });
            const data = await res.json();
            setFdbs(data.data || []);
        } catch (err) {
            console.error("Erreur fdbs:", err);
        }
    };

    const recupererProjets = async () => {
        try {
            const res = await fetch(`${API}/procedures/projets`, {
                headers: { Authorization: `Bearer ${recupererJeton()}` },
            });
            const data = await res.json();
            setProjets(data.data || []);
        } catch (err) {
            console.error("Erreur projets:", err);
        }
    };

    const recupererProcedures = async () => {
        try {
            const res = await fetch(`${API}/procedures`);
            const data = await res.json();
            setProcedures(data.data || []);
        } catch (err) {
            console.error("Erreur procedures:", err);
        }
    };

    useEffect(() => {
        if (peutGerer) {
            recupererFdbs();
            recupererProjets();
            recupererProcedures();
        }
    }, [peutGerer]);

    const gererAcceptation = async (item) => {
        if (!utilisateur) {
            toast.error("Session expirée. Veuillez vous reconnecter.");
            return;
        }
        try {
            const res = await fetch(`${API}/procedures/fdb/${item.id}/approve`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${recupererJeton()}`,
                },
                body: JSON.stringify({ user: utilisateur }),
            });
            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.message || "Erreur lors de l'approbation");
            }
            await recupererFdbs();
            await recupererProjets();
            toast.success("Demande acceptée avec succès !");
        } catch (err) {
            console.error(err);
            toast.error(err.message || "Erreur de connexion au serveur");
        }
    };

    const gererRejet = async (id) => {
        try {
            await fetch(`${API}/procedures/fdb/${id}/reject`, {
                method: "POST",
                headers: { Authorization: `Bearer ${recupererJeton()}` },
            });
            await recupererFdbs();
            toast.success("Demande rejetée");
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors du rejet");
        }
    };

    const gererClicEdition = (requete) => {
        setDemandeSelectionnee(requete);
        setEditionOuverte(true);
    };

    const gererSuccesMiseAJour = async () => {
        await recupererFdbs();
        toast.success("Fiche mise à jour");
    };

    const gererDiffusion = async (projet) => {
        if (estEnDiffusion) return;
        try {
            setEstEnDiffusion(true);
            const res = await fetch(`${API}/procedures/projets/${projet.id}/diffuse`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${recupererJeton()}`,
                },
                body: JSON.stringify({ user: utilisateur }),
            });
            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || "Erreur diffusion");
            }
            await recupererProjets();
            await recupererProcedures();
            toast.success("Procédure diffusée sur le portail !");
        } catch (err) {
            console.error(err);
            toast.error(err.message || "Erreur lors de la diffusion");
        } finally {
            setEstEnDiffusion(false);
        }
    };

    const proceduresVisibles = (estSuperAdmin
        ? procedures
        : procedures.filter((procedure) =>
            String(procedure.pole || "").trim().toLowerCase() ===
            String(utilisateur?.pole || "").trim().toLowerCase()
        )
    ).map((procedure) => ({
        ...procedure,
        status: "DIFFUSED",
    }));

    return (
        <div className="max-w-6xl mx-auto space-y-8">

            {/* EN-TÊTE */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                        {estAdmin
                            ? "Tableau de bord Administrateur"
                            : estIntervenant
                                ? "Tableau de bord Intervenant"
                                : "Tableau de bord"}

                    </h1>
                    <p className="text-gray-500 dark:text-zinc-400 text-sm">
                        {estSuperAdmin
                            ? "Supervision RH — tous les pôles"
                            : `Gestion du pôle ${utilisateur?.pole || "non défini"} — demandes des utilisateurs`}
                    </p>

                </div>

                {role === "USER" && (
                    <button
                        onClick={() => setDialogueOuvert(true)}
                        className="px-5 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700 transition"
                    >
                        Créer une fiche de besoin
                    </button>
                )}

                <CreateProjectDialog
                    isDialogOpen={dialogueOuvert}
                    setIsDialogOpen={setDialogueOuvert}
                    onCreated={recupererFdbs}
                />
            </div>

            {/* STATISTIQUES */}
            <GrilleStatistiques evaluations={fdbs} projets={projets} procedures={proceduresVisibles} />

            {/* DEMANDES EN ATTENTE */}
            {peutGerer && (
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg overflow-hidden shadow-sm">
                    <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-semibold">Fiches de besoin en attente</h2>
                            <p className="text-sm text-gray-500">
                                Demandes utilisateurs du pôle <strong>{utilisateur?.pole || "non défini"}</strong>.
                            </p>
                        </div>
                        <div className="relative w-full md:w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                            <input
                                value={demandeRecherche}
                                onChange={(event) => setDemandeRecherche(event.target.value)}
                                placeholder="Rechercher une demande..."
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 dark:bg-zinc-800/50 text-gray-500 uppercase text-[10px] font-bold tracking-wider">
                                <tr>
                                    <th className="px-6 py-4">Utilisateur</th>
                                    <th className="px-6 py-4">Nom de la demande</th>
                                    <th className="px-6 py-4">Pôle</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Échéance</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                                {fdbsFiltres.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-10 text-center text-gray-400">
                                            Aucune demande en attente
                                        </td>
                                    </tr>
                                ) : (
                                    fdbsFiltres.map((item) => (
                                        <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="size-8 rounded-full bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xs">
                                                        {item.user?.prenom?.charAt(0) || <UserIcon size={14} />}
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium text-gray-900 dark:text-zinc-200">
                                                            {item.user?.prenom} {item.user?.nom}
                                                        </span>
                                                        <span className="text-[10px] text-gray-500 truncate max-w-[120px]">{item.user?.email}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="font-semibold text-gray-900 dark:text-zinc-200">{item.name}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-bold border border-zinc-200 dark:border-zinc-700 uppercase tracking-wider">
                                                    {item.pole}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${item.typeDemande === "Création" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-amber-50 text-amber-700 border-amber-100"}`}>
                                                    {item.typeDemande}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-xs text-gray-500">
                                                {item.due_date ? new Date(item.due_date).toLocaleDateString() : "Non définie"}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button onClick={() => gererClicEdition(item)} className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-lg transition-colors">
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button onClick={() => gererAcceptation(item)} className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors">
                                                        <Check size={16} />
                                                    </button>
                                                    <button onClick={() => gererRejet(item.id)} className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                                                        <X size={16} />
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
            )}

            <EditRequestDialog
                isOpen={editionOuverte}
                setIsOpen={setEditionOuverte}
                request={demandeSelectionnee}
                onUpdateSuccess={gererSuccesMiseAJour}
            />

            {/* PROJETS ACTIFS */}
            {peutGerer && activeProjets.length > 0 && (
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-6">
                    <h2 className="text-lg font-semibold mb-1">Projets actifs</h2>
                    <p className="text-sm text-gray-500 mb-4">
                        Suivi de l'élaboration des procédures approuvées.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...activeProjets].reverse().map((p) => (
                            <div key={p.id} className="flex flex-col">
                                <ProjectCard project={p} />
                                <div className="mt-2">
                                    {(p.progress || 0) === 100 && p.status === "COMPLETED" && (
                                        <button
                                            onClick={() => gererDiffusion(p)}
                                            disabled={estEnDiffusion}
                                            className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition shadow-sm disabled:opacity-50"
                                        >
                                            <Send size={14} />
                                            {estEnDiffusion ? "Diffusion..." : "Diffuser sur le portail"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* PROCÉDURES PUBLIÉES */}
            {peutGerer && proceduresVisibles.length > 0 && (
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-lg p-6">
                    <h2 className="text-lg font-semibold mb-1">Procédures publiées</h2>
                    <p className="text-sm text-gray-500 mb-4">
                        Procédures diffusées et disponibles sur le portail.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {proceduresVisibles.map((p) => (
                            <div key={p.id} className="flex flex-col">
                                <ProjectCard project={p} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
};

export default TableauDeBord;
