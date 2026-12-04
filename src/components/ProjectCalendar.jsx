import { useState } from "react";
import { format, isSameDay, isBefore, startOfMonth, endOfMonth, eachDayOfInterval, addMonths, subMonths, isValid } from "date-fns";
import { CalendarIcon, User, ChevronLeft, ChevronRight, CheckCircle } from "lucide-react";

const typeColors = {
    BUG: "bg-red-200 text-red-800 dark:bg-red-500 dark:text-red-900",
    FEATURE: "bg-blue-200 text-blue-800 dark:bg-blue-500 dark:text-blue-900",
    TASK: "bg-green-200 text-green-800 dark:bg-green-500 dark:text-green-900",
    IMPROVEMENT: "bg-purple-200 text-purple-800 dark:bg-purple-500 dark:text-purple-900",
    OTHER: "bg-amber-200 text-amber-800 dark:bg-amber-500 dark:text-amber-900",
};

const ProjectCalendar = ({ project }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const today = new Date();
    const receptionDate = project?.createdAt ? new Date(project.createdAt) : null;
    const dueDate = project?.due_date ? new Date(project.due_date) : null;
    const completionDate = project?.completedAt ? new Date(project.completedAt) : null;

    const handleMonthChange = (direction) => {
        setCurrentMonth((prev) => (direction === "next" ? addMonths(prev, 1) : subMonths(prev, 1)));
    };

    const daysInMonth = eachDayOfInterval({
        start: startOfMonth(currentMonth),
        end: endOfMonth(currentMonth),
    });

    const isReception = (date) => receptionDate && isSameDay(date, receptionDate);
    const isDue = (date) => dueDate && isSameDay(date, dueDate);
    const isCompleted = (date) => completionDate && isSameDay(date, completionDate);

    const currentPhase = String(project?.phase || "Planification");
    const progress = project?.progress || 0;

    return (
        <div className="w-full">
            <div className="not-dark:bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
                    <div className="space-y-1">
                        <h2 className="text-zinc-900 dark:text-white text-lg font-bold flex gap-3 items-center">
                            <CalendarIcon className="size-5 text-blue-500" /> 
                            Chronologie du Projet
                        </h2>
                        <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 dark:bg-blue-500/10 rounded-md border border-blue-100 dark:border-blue-500/20">
                                <div className="size-1.5 bg-blue-500 rounded-full animate-pulse" />
                                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-tight">Phase: {currentPhase}</span>
                            </div>
                            <span className="text-[10px] font-black text-zinc-400 dark:text-zinc-500">{progress}% d'avancement</span>
                        </div>
                    </div>
                    
                    <div className="flex gap-3 items-center bg-zinc-50 dark:bg-zinc-800/50 p-1 rounded-xl border border-zinc-100 dark:border-zinc-700 self-start md:self-auto">
                        <button onClick={() => handleMonthChange("prev")} className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg transition-all shadow-sm">
                            <ChevronLeft className="size-5 text-zinc-600 dark:text-zinc-400" />
                        </button>
                        <span className="text-zinc-900 dark:text-white font-bold px-4 text-sm uppercase tracking-wider">
                            {isValid(currentMonth) ? format(currentMonth, "MMMM yyyy") : "Date"}
                        </span>
                        <button onClick={() => handleMonthChange("next")} className="p-1.5 hover:bg-white dark:hover:bg-zinc-700 rounded-lg transition-all shadow-sm">
                            <ChevronRight className="size-5 text-zinc-600 dark:text-zinc-400" />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-7 text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4 text-center">
                    {["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"].map((day) => (
                        <div key={day}>{day}</div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-3">
                    {daysInMonth.map((day) => {
                        const isSelected = isSameDay(day, selectedDate);
                        const isToday = isSameDay(day, today);
                        const isRec = isReception(day);
                        const isD = isDue(day);
                        const isC = isCompleted(day);

                        return (
                            <button
                                key={day.toISOString()}
                                onClick={() => setSelectedDate(day)}
                                className={`relative h-16 sm:h-20 rounded-2xl flex flex-col items-center justify-center text-sm transition-all duration-300
                                ${isSelected 
                                    ? "bg-blue-600 text-white ring-4 ring-blue-500/20 shadow-lg shadow-blue-500/20 scale-[1.02] z-10" 
                                    : isRec
                                    ? "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 border-2 border-blue-200 dark:border-blue-500/30"
                                    : isD
                                    ? "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 border-2 border-red-200 dark:border-red-500/30"
                                    : isC
                                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 border-2 border-emerald-200 dark:border-emerald-500/30"
                                    : isToday
                                    ? "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-300"
                                    : "bg-zinc-50 text-zinc-900 dark:bg-zinc-800/40 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-transparent"}`}
                            >
                                <span className={`font-bold ${isSelected ? "text-lg" : "text-sm"}`}>{format(day, "d")}</span>
                                <div className="mt-1 flex gap-1">
                                    {isRec && <div className="size-1.5 bg-blue-500 rounded-full" />}
                                    {isD && <div className="size-1.5 bg-red-500 rounded-full" />}
                                    {isC && <div className="size-1.5 bg-emerald-500 rounded-full" />}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Legend */}
                <div className="mt-8 flex flex-wrap gap-6 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                    <div className="flex items-center gap-2">
                        <div className="size-3 rounded-full bg-blue-500" />
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Réception</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="size-3 rounded-full bg-red-500" />
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Échéance</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="size-3 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Validé & Diffusé</span>
                    </div>
                </div>
            </div>

            {/* Details Section */}
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                            <CalendarIcon className="size-5 text-blue-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Date de Réception</p>
                            <p className="text-sm font-bold text-zinc-900 dark:text-white">
                                {receptionDate ? format(receptionDate, "dd MMMM yyyy") : "Non définie"}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
                            <CalendarIcon className="size-5 text-red-500" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Date d'Échéance</p>
                            <p className="text-sm font-bold text-zinc-900 dark:text-white">
                                {dueDate ? format(dueDate, "dd MMMM yyyy") : "Non définie"}
                            </p>
                        </div>
                    </div>
                </div>

                {completionDate && (
                    <div className="bg-emerald-50/50 dark:bg-emerald-500/5 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center">
                                <CheckCircle className="size-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Validé & Diffusé le</p>
                                <p className="text-sm font-bold text-emerald-900 dark:text-emerald-50">
                                    {format(completionDate, "dd MMMM yyyy")}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProjectCalendar;
