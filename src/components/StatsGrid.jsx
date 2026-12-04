import { FolderOpen, Activity, Clock, AlertTriangle } from "lucide-react";
import { useEffect, useState } from "react";

export default function GrilleStatistiques({ evaluations = [], projets = [], procedures = [] }) {
    
   const fichesEnAttente = evaluations.filter(
    (a) => a.status === "PENDING").length;

    const [statistiques, setStatistiques] = useState({
        totalProjets: 0,
        projetsActifs: 0,
        tachesEnRetard: 0,
    });

    const cartesStatistiques = [
        {
            icon: FolderOpen,
            title: "Total des Projets",
            value: statistiques.totalProjets,
            subtitle: "total enregistrés",
            bgColor: "bg-blue-500/10",
            textColor: "text-blue-500",
        },
        {
            icon: Activity,
            title: "Projets Actifs",
            value: statistiques.projetsActifs,
            subtitle: "en cours",
            bgColor: "bg-emerald-500/10",
            textColor: "text-emerald-500",
        },
        {
            icon: Clock,
            title: "Demandes en Attente",
            value: fichesEnAttente,
            subtitle: "en attente de validation",
            bgColor: "bg-yellow-500/10",
            textColor: "text-yellow-500",
        },
        {
            icon: FolderOpen,
            title: "Procédures Diffusées",
            value: procedures.length,
            subtitle: "disponibles sur le portail",
            bgColor: "bg-purple-500/10",
            textColor: "text-purple-500",
        },
    ];

    useEffect(() => {
        setStatistiques({
            totalProjets: projets.length,

            projetsActifs: projets.filter(
                (p) => p.status !== "CANCELLED" && p.status !== "COMPLETED" && p.status !== "DIFFUSED"
            ).length,

            tachesEnRetard: projets.reduce(
                (acc, projet) =>
                    acc +
                    (projet.tasks || []).filter(
                        (t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== "DONE"
                    ).length,
                0
            ),
        });
    }, [projets]);

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 my-9">
            {cartesStatistiques.map(
                ({ icon: Icon, title, value, subtitle, bgColor, textColor }, i) => (
                    <div
                        key={i}
                        className="bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition duration-200 rounded-xl shadow-sm hover:shadow-md"
                    >
                        <div className="p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-1">
                                        {title}
                                    </p>
                                    <p className="text-3xl font-bold text-zinc-900 dark:text-white">
                                        {value}
                                    </p>
                                    {subtitle && (
                                        <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                                            {subtitle}
                                        </p>
                                    )}
                                </div>

                                <div
                                    className={`p-3 rounded-2xl ${bgColor} flex items-center justify-center`}
                                >
                                    <Icon size={20} className={textColor} />
                                </div>
                            </div>
                        </div>
                    </div>
                )
            )}
        </div>
    );
}