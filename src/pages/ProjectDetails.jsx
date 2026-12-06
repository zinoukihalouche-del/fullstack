import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
    ArrowLeft,
    Calendar,
    Zap,
    Save,
    CheckCircle,
    Send,
    Clock,
    User as UserIcon,
    FileText,
    History
} from "lucide-react";
import ProjectCalendar from "../components/ProjectCalendar";
import PhaseHistory from "../components/PhaseHistory";
import toast from "react-hot-toast";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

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
];

const SPECIAL_STATUSES = [
    { label: "En stand-by", value: "STAND_BY", color: "bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/20" },
    { label: "Projet Annulé", value: "CANCELLED", color: "bg-red-100 dark:bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/20" },
];

const getPhaseFromProgress = (progress, status) => {
    if (status === "STAND_BY") return "En stand-by";
    if (status === "CANCELLED") return "Projet Annulé";
    const phase = PHASES.find((p) => p.progress === progress);
    return phase ? phase.label : "";
};

const ProjectSteps = ({ project, onUpdate, onDiffuse, isDiffusing }) => {
    const defaultProgress = !project?.progress || project.progress === 0 ? 5 : project.progress;
    const defaultPhase = getPhaseFromProgress(defaultProgress, project?.status) || PHASES[0].label;

    const [selectedPhase, setSelectedPhase] = useState(defaultPhase);
    const [progress, setProgress] = useState(defaultProgress);
    const [status, setStatus] = useState(project?.status || "PLANNING");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const newProgress = !project?.progress || project.progress === 0 ? 5 : project.progress;
        setSelectedPhase(getPhaseFromProgress(newProgress, project?.status) || PHASES[0].label);
        setProgress(newProgress);
        setStatus(project?.status || "PLANNING");
    }, [project]);

    const handlePhaseChange = (selectedLabel) => {
        setSelectedPhase(selectedLabel);
        const phase = PHASES.find((p) => p.label === selectedLabel);

        if (selectedLabel === "En stand-by") {
            setStatus("STAND_BY");
        } else if (selectedLabel === "Projet Annulé") {
            setStatus("CANCELLED");
            setProgress(0);
        } else if (phase) {
            setProgress(phase.progress);
            setStatus(phase.progress === 100 ? "COMPLETED" : "ACTIVE");
        }
    };

    const handleSave = async () => {
        setIsSubmitting(true);
        try {
            const updates = { progress, status, phase: selectedPhase };
            if (progress === 100 && !project.completedAt) {
                updates.completedAt = new Date().toISOString();
            } else if (progress < 100) {
                updates.completedAt = null;
            }
            await onUpdate(updates);
        } catch (err) {
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const steps = PHASES.filter(p => p.progress !== null);
    const currentStepIndex = steps.reduce((acc, step, idx) => {
        if (progress >= step.progress) return idx;
        return acc;
    }, -1);

    const isSpecial = status === "STAND_BY" || status === "CANCELLED";

    return (
        <div className="space-y-6 w-full">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
                <div className="flex flex-col md:flex-row items-end gap-6">
                    <div className="flex-1 w-full space-y-2">
                        <label className="text-[10px] font-black text-zinc-500 dark:text-zinc-400 uppercase tracking-widest ml-1">Mettre à jour la phase</label>
                        <select
                            value={selectedPhase}
                            onChange={(e) => handlePhaseChange(e.target.value)}
                            disabled={project?.status === "DIFFUSED" || project?.status === "CANCELLED" || project?.progress === 100}
                            className="w-full px-4 py-3 rounded-2xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 text-sm outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-bold disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            <option value="">Sélectionner une phase</option>
                            {PHASES.map((phase) => (
                                <option key={phase.label} value={phase.label}>
                                    {phase.label}
                                </option>
                            ))}
                            {SPECIAL_STATUSES.map(s => (
                                <option key={s.value} value={s.label}>{s.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex w-full md:w-auto gap-3">
                        {project?.status !== "DIFFUSED" && project?.status !== "CANCELLED" && project?.progress !== 100 && (
                            <button
                                onClick={handleSave}
                                disabled={isSubmitting}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-2xl font-bold disabled:opacity-70 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                            >
                                <Save size={18} />
                                {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                            </button>
                        )}
                        {project?.progress === 100 && project?.status === "COMPLETED" && (
                            <button
                                onClick={onDiffuse}
                                disabled={isDiffusing}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white text-sm rounded-2xl font-bold transition-all shadow-lg shadow-purple-500/20 active:scale-95 disabled:opacity-50"
                            >
                                <Send size={18} />
                                {isDiffusing ? "Diffusion..." : "Diffuser sur le portail"}
                            </button>
                        )}
                    </div>
                </div>

                <div className="mt-10 flex items-center gap-8">
                    <div className="shrink-0 text-center">
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-1">Progression</p>
                        <span className="text-4xl font-black text-blue-600">{progress}%</span>
                    </div>
                    <div className="flex-1">
                        <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-4 overflow-hidden shadow-inner">
                            <div
                                className="bg-gradient-to-r from-blue-500 via-blue-600 to-blue-400 h-full rounded-full transition-all duration-1000 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 overflow-x-auto shadow-sm">
                <div className="min-w-[900px] flex items-start gap-0">
                    {steps.map((step, idx) => {
                        const isDone = progress >= step.progress;
                        const isCurrent = idx === currentStepIndex && !isSpecial;

                        return (
                            <div key={idx} className="flex-1 relative group">
                                {idx < steps.length - 1 && (
                                    <div className={`absolute top-5 left-1/2 w-full h-[2px] ${progress > step.progress ? "bg-emerald-500" : "bg-zinc-100 dark:bg-zinc-800"}`} />
                                )}
                                <div className="relative flex flex-col items-center text-center px-4">
                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-500 z-10 shadow-sm ${isDone ? "bg-emerald-500 text-white" : isCurrent ? "bg-blue-600 text-white ring-8 ring-blue-500/10" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 border-2 border-zinc-200 dark:border-zinc-700"
                                        }`}>
                                        {isDone ? <CheckCircle size={20} /> : <span className="text-xs font-bold">{idx + 1}</span>}
                                    </div>
                                    <div className="mt-4 space-y-1">
                                        <p className={`text-[10px] leading-tight font-black uppercase tracking-tight line-clamp-2 px-1 ${isCurrent ? "text-blue-600 dark:text-blue-400" : isDone ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500"
                                            }`}>
                                            {step.label}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {isSpecial && (
                    <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800 flex justify-center gap-4">
                        {SPECIAL_STATUSES.map((s) => {
                            if (status !== s.value) return null;
                            return (
                                <div key={s.value} className={`flex items-center gap-2 px-6 py-2 rounded-full border ${s.color}`}>
                                    <span className="text-xs font-bold uppercase tracking-widest">{s.label}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default function ProjectDetail() {
    const [searchParams] = useSearchParams();
    const id = searchParams.get('id');
    const navigate = useNavigate();
    const user = useSelector((state) => state?.auth?.user);
    const role = user?.role || "VISITOR";
    const canSeeSteps = role === "ADMIN" || role === "INTERVENANT";

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDiffusing, setIsDiffusing] = useState(false);
    const [showPhases, setShowPhases] = useState(false);

    const fetchProject = async () => {
        try {
            const res = await fetch(`${API}/procedures/projets/${id}`, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            const data = await res.json();
            if (res.ok && data.data) {
                setProject(data.data);
            } else {
                const res2 = await fetch(`${API}/procedures/${id}`);
                const data2 = await res2.json();
                if (res2.ok && data2.data) {
                    setProject({ ...data2.data, status: "DIFFUSED" });
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchProject();
    }, [id]);

    const handleUpdateProject = async (updates) => {
        if (!project) return;
        try {
            const res = await fetch(`${API}/procedures/projets/${project.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify(updates)
            });
            if (res.ok) {
                setProject(prev => ({ ...prev, ...updates }));
                toast.success("Mise à jour réussie !");
            }
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors de la mise à jour");
        }
    };

    const handleDiffuse = async () => {
        if (!project || isDiffusing) return;
        try {
            setIsDiffusing(true);
            const res = await fetch(`${API}/procedures/projets/${project.id}/diffuse`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify({ user })
            });
            if (res.ok) {
                setProject(prev => ({ ...prev, status: "DIFFUSED", diffusedAt: new Date().toISOString() }));
                toast.success("Projet diffusé sur le portail !");
            }
        } catch (err) {
            console.error(err);
            toast.error("Erreur lors de la diffusion");
        } finally {
            setIsDiffusing(false);
        }
    };

    if (loading) return <div className="p-20 text-center font-bold text-zinc-400 animate-pulse">Chargement...</div>;

    if (!project) {
        return (
            <div className="p-20 text-center">
                <h1 className="text-4xl font-black text-zinc-200 uppercase tracking-tighter mb-8">Projet non trouvé</h1>
                <button onClick={() => navigate('/projects')} className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-500/20 active:scale-95">
                    Retour aux procédures
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto pb-24 space-y-12 text-zinc-900 dark:text-white">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate(-1)} className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:scale-110 transition-transform shadow-sm">
                        <ArrowLeft size={20} />
                    </button>
                    <div className="space-y-2">
                        <h1 className="text-4xl font-black tracking-tight">{project.name}</h1>
                        <div className="flex items-center gap-3">
                            {project.reference && (
                                <span className="text-[10px] font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 px-3 py-1 rounded-lg border border-blue-100 dark:border-blue-500/20">
                                    {project.reference}
                                </span>
                            )}
                            <span className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest border border-blue-100 dark:border-blue-500/20">
                                {project.status}
                            </span>
                            <span className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 text-[10px] font-black uppercase tracking-widest">
                                {project.pole}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
                    <div className="size-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center"><UserIcon size={24} /></div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Responsable</p>
                        <p className="font-bold">{project.user?.prenom} {project.user?.nom || "Chargement..."}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
                    <div className="size-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center"><Clock size={24} /></div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Échéance</p>
                        <p className="font-bold">
                            {project.due_date && !isNaN(new Date(project.due_date).getTime()) 
                                ? new Date(project.due_date).toLocaleDateString() 
                                : "Aucune"}
                        </p>
                    </div>
                </div>
                <div className="bg-white dark:bg-zinc-900 p-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-4">
                    <div className="size-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center"><FileText size={24} /></div>
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Type de Demande</p>
                        <p className="font-bold">{project.typeDemande}</p>
                    </div>
                </div>
            </div>

            {/* Description Card */}
            <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <h2 className="text-xl font-black uppercase tracking-tight mb-4">Description du besoin</h2>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {project.description || "Aucune description fournie."}
                </p>
            </div>

            {/* Avancement Section */}
            <div className="space-y-8">
                <div className="flex items-center gap-3">
                    <Zap className="size-6 text-amber-500 fill-amber-500/10" />
                    <h2 className="text-xl font-black uppercase tracking-tight">Avancement du Projet</h2>
                </div>
                
                {canSeeSteps && project.status !== "DIFFUSED" ? (
                    <ProjectSteps project={project} onUpdate={handleUpdateProject} onDiffuse={handleDiffuse} isDiffusing={isDiffusing} />
                ) : (
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 shadow-sm">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                            <div className="flex items-center gap-4 text-emerald-600 font-bold">
                                <CheckCircle size={24} />
                                <span>Cette procédure est déjà validée et diffusée.</span>
                            </div>
                            <button 
                                onClick={() => setShowPhases(!showPhases)}
                                className="px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl font-bold transition-colors text-sm flex items-center gap-2"
                            >
                                <History size={16} />
                                {showPhases ? "Masquer l'historique" : "Historique des phases"}
                            </button>
                        </div>
                        <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-4 overflow-hidden">
                            <div className="bg-emerald-500 h-full rounded-full" style={{ width: "100%" }} />
                        </div>
                        
                        {showPhases && <PhaseHistory projetId={project.projetId || project.id} />}
                    </div>
                )}
            </div>

            {/* Calendar Section */}
            <div className="space-y-8">
                <div className="flex items-center gap-3">
                    <Calendar className="size-6 text-blue-500 fill-blue-500/10" />
                    <h2 className="text-xl font-black uppercase tracking-tight">Chronologie</h2>
                </div>
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-2 shadow-sm overflow-hidden">
                    <ProjectCalendar project={project} />
                </div>
            </div>

        </div>
    );
}