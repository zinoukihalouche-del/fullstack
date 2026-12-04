
import { Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";


const PHASES = [
    { label: "Réception de la Fiche de besoin validé", progress: 5 },
    { label: "Lancement du projet", progress: 10 },
    { label: "Analyse de besoin", progress: 20 },
    { label: "Collecte de données", progress: 30 },
    { label: "En cours d'élaboration", progress: 40 },
    { label: "En cours de validation", progress: 50 },
    { label: "En cours de vérification", progress: 70 },
    { label: "En cours de signature", progress: 90 },
    { label: "Validé et Diffusé", progress: 100 },
    { label: "En stand-by", progress: null },
    { label: "Projet Annulé", progress: null },
];

const getPhaseFromProgress = (progress, status) => {
    if (status === "STAND_BY") return "En stand-by";
    if (status === "CANCELLED") return "Projet Annulé";
    const phase = PHASES.find((p) => p.progress === progress);
    return phase ? phase.label : "";
};

export default function ProjectSettings({ project, onUpdate }) {

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "PLANNING",

        start_date: new Date().toISOString().split("T")[0],
        end_date: "",
        progress: 0,
        phase: "",
    });

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (project) {
            setFormData({
                name: project.name || "",
                description: project.description || "",
                status: project.status || "PLANNING",

                start_date: project.createdAt || new Date().toISOString(),
                end_date: project.due_date || "",
                progress: project.progress || 0,
                phase: getPhaseFromProgress(project.progress, project.status),
            });
        }
    }, [project]);

    // When phase changes → auto-set progress and status
    const handlePhaseChange = (selectedLabel) => {
        const phase = PHASES.find((p) => p.label === selectedLabel);
        if (!phase) return;

        if (selectedLabel === "En stand-by") {
            setFormData((prev) => ({
                ...prev,
                phase: selectedLabel,
                status: "STAND_BY",
            }));
        } else if (selectedLabel === "Projet Annulé") {
            setFormData((prev) => ({
                ...prev,
                phase: selectedLabel,
                status: "CANCELLED",
                progress: 0,
            }));
        } else if (selectedLabel === "Validé et Diffusé") {
            setFormData((prev) => ({
                ...prev,
                phase: selectedLabel,
                progress: 100,
                status: "COMPLETED",
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                phase: selectedLabel,
                progress: phase.progress,
                status: "ACTIVE",
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await onUpdate({
                name: formData.name,
                description: formData.description,
                status: formData.status,

                due_date: formData.end_date,
                progress: formData.progress,
                responsableId: project.responsableId
            });
        } catch (error) {
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClasses = "w-full px-4 py-2.5 rounded-xl mt-2 border text-sm bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none font-medium";
    const cardClasses = "rounded-3xl border p-8 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-sm";
    const labelClasses = "text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 ml-1";

    const safeDate = (val) => {
        if (!val) return "";
        try {
            return new Date(val).toISOString().split("T")[0];
        } catch {
            return "";
        }
    };

    return (
        <div className="grid lg:grid-cols-3 gap-8">
            {/* Project Details */}
            <div className={`${cardClasses} lg:col-span-2`}>
                <h2 className="text-xl font-black uppercase tracking-tight text-zinc-900 dark:text-white mb-6">Informations Générales</h2>
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Name */}
                    <div className="space-y-1">
                        <label className={labelClasses}>Nom du Projet</label>
                        <input
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className={inputClasses}
                            required
                        />
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                        <label className={labelClasses}>Description du besoin</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className={inputClasses + " h-32 resize-none"}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Phase selector → auto-sets progress + status */}
                        <div className="space-y-1">
                            <label className={labelClasses}>Phase Actuelle</label>
                            <select
                                value={formData.phase}
                                onChange={(e) => handlePhaseChange(e.target.value)}
                                className={inputClasses}
                            >
                                <option value="">Sélectionner une phase</option>
                                {PHASES.map((phase) => (
                                    <option key={phase.label} value={phase.label}>
                                        {phase.progress !== null ? `${phase.label} (${phase.progress}%)` : phase.label}
                                    </option>
                                ))}
                            </select>
                        </div>


                    </div>

                    {/* Timeline */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1">
                            <label className={labelClasses}>Date de début</label>
                            <input
                                type="date"
                                value={safeDate(formData.start_date)}
                                readOnly
                                className={inputClasses + " opacity-60 cursor-not-allowed"}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className={labelClasses}>Date d'échéance</label>
                            <input
                                type="date"
                                value={safeDate(formData.end_date)}
                                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                className={inputClasses}
                            />
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="pt-4 flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20 active:scale-95 disabled:opacity-70"
                        >
                            <Save className="size-4" />
                            {isSubmitting ? "Enregistrement..." : "Sauvegarder les modifications"}
                        </button>
                    </div>
                </form>
            </div>

            {/* Side Card: Summary / Status */}
            <div className="space-y-8">
                <div className={cardClasses}>
                    <h2 className="text-xl font-black uppercase tracking-tight text-zinc-900 dark:text-white mb-6">Pilotage</h2>

                    <div className="space-y-6">
                        <div>
                            <p className={labelClasses + " mb-2"}>Progression</p>
                            <div className="flex items-end justify-between mb-2">
                                <span className="text-4xl font-black text-blue-600">{formData.progress}%</span>
                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{formData.status}</span>
                            </div>
                            <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-3 overflow-hidden shadow-inner">
                                <div
                                    className="bg-gradient-to-r from-blue-500 via-blue-600 to-blue-400 h-full rounded-full transition-all duration-1000 ease-out"
                                    style={{ width: `${formData.progress}%` }}
                                />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-zinc-100 dark:border-zinc-800">
                            <p className={labelClasses + " mb-4"}>Responsable</p>
                            <div className="flex items-center gap-4">
                                <div className="size-12 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
                                    <span className="text-lg font-bold">{(project.user?.prenom || "A").charAt(0)}</span>
                                </div>
                                <div>
                                    <p className="font-bold text-zinc-900 dark:text-white">{project.user?.prenom} {project.user?.nom}</p>
                                    <p className="text-xs text-zinc-500 font-medium">{project.user?.email}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={cardClasses}>
                    <h2 className="text-xl font-black uppercase tracking-tight text-zinc-900 dark:text-white mb-4">Équipe</h2>
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-sm font-bold text-zinc-400">Membres assignés</p>
                        <button
                            onClick={() => setIsDialogOpen(true)}
                            className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-all"
                        >
                            <Plus size={16} />
                        </button>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 rounded-2xl bg-blue-50/50 dark:bg-blue-500/5 border border-blue-100 dark:border-blue-500/20">
                            <div className="size-8 rounded-lg bg-blue-100 dark:bg-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">
                                {(project.user?.prenom || "A").charAt(0)}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-zinc-900 dark:text-white">{project.user?.prenom} {project.user?.nom}</p>
                                <p className="text-[10px] text-blue-600 dark:text-blue-400 font-black uppercase tracking-widest">Team Lead</p>
                            </div>
                        </div>
                        <p className="text-[10px] text-center text-zinc-400 font-bold uppercase tracking-widest py-4">Aucun autre membre</p>
                    </div>

                    <AddProjectMember
                        isDialogOpen={isDialogOpen}
                        setIsDialogOpen={setIsDialogOpen}
                    />
                </div>
            </div>
        </div>
    );
}