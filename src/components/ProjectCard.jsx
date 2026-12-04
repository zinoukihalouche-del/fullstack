import { Link } from "react-router-dom";
import { CheckCircle2, Clock, User } from "lucide-react";


const statusColors = {
    PLANNING: "bg-gray-200 dark:bg-zinc-600 text-gray-900 dark:text-zinc-200",
    ACTIVE: "bg-emerald-200 dark:bg-emerald-500 text-emerald-900 dark:text-emerald-900",
    ON_HOLD: "bg-amber-200 dark:bg-amber-500 text-amber-900 dark:text-amber-900",
    COMPLETED: "bg-blue-200 dark:bg-blue-500 text-blue-900 dark:text-blue-900",
    CANCELLED: "bg-red-200 dark:bg-red-500 text-red-900 dark:text-red-900",
    DIFFUSED: "bg-purple-200 dark:bg-purple-500 text-purple-900 dark:text-purple-900",
};

const ProjectCard = ({ project, disabled }) => {
    const CardContent = (
        <div className={`bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-gray-200 dark:border-zinc-800 rounded-lg p-5 transition-all duration-200 h-full ${
            disabled ? "opacity-75 cursor-not-allowed" : "hover:border-gray-300 dark:hover:border-zinc-700 group cursor-pointer"
        }`}>
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">{project.reference}</p>
                    <h3 className={`font-semibold text-gray-900 dark:text-zinc-200 mb-1 truncate transition-colors ${
                        !disabled && "group-hover:text-blue-500 dark:group-hover:text-blue-400"
                    }`}>
                        {project.name}
                    </h3>
                    <p className="text-gray-500 dark:text-zinc-400 text-sm line-clamp-2 mb-3">
                        {project.description || "No description"}
                    </p>
                    {project.creator && (
                        <div className="flex items-center gap-1.5 mb-2">
                            <User size={12} className="text-zinc-400" />
                            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium uppercase tracking-wider">
                                Créé par: {project.creator.prenom} {project.creator.nom}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-2 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${statusColors[project.status] || statusColors.PLANNING}`} >
                        {project.status === "DIFFUSED" ? "TERMINÉE" : String(project.status || "PLANNING").replace("_", " ")}
                    </span>
                    {project.typeDemande && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
                            {project.typeDemande}
                        </span>
                    )}
                    {project.reference && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20">
                            {project.reference}
                        </span>
                    )}
                </div>
                {project.pole && (
                    <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                        <span className="text-[10px] font-bold uppercase tracking-widest bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-700">
                            {project.pole}
                        </span>
                    </div>
                )}
            </div>

            {/* Finished state or active progress */}
            {project.status === "DIFFUSED" ? (
                <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-zinc-800">
                    <div className="flex items-center gap-2 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={16} />
                        <span>Terminée</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-medium text-purple-600 dark:text-purple-400">
                        <Clock size={14} />
                        <span>Diffusée le : {project.diffusedAt ? new Date(project.diffusedAt).toLocaleDateString() : '—'}</span>
                    </div>
                </div>
            ) : (
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500 dark:text-zinc-500">Progress</span>
                        <span className="text-gray-400 dark:text-zinc-400">{project.progress || 0}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-zinc-800 h-1.5 rounded">
                        <div className="h-1.5 rounded bg-blue-500" style={{ width: `${project.progress || 0}%` }} />
                    </div>
                </div>
            )}
        </div>
    );

    if (disabled) {
        return CardContent;
    }

    return (
        <Link to={`/projectsDetail?id=${project.id}`}>
            {CardContent}
        </Link>
    );
};

export default ProjectCard;
