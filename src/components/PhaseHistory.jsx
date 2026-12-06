import { useState, useEffect } from "react";
import { History } from "lucide-react";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

const PhaseHistory = ({ projetId }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await fetch(`${API}/procedures/projets/${projetId}/versions`, {
                    headers: { Authorization: `Bearer ${getToken()}` }
                });
                const data = await res.json();
                if (res.ok && data.data) {
                    setHistory(data.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        if (projetId) {
            fetchHistory();
        } else {
            setLoading(false);
        }
    }, [projetId]);

    if (loading) return <div className="mt-6 text-center text-sm font-medium text-zinc-500 animate-pulse">Chargement de l'historique...</div>;
    if (history.length === 0) return <div className="mt-6 text-center text-sm font-medium text-zinc-500">Aucun historique trouvé.</div>;

    return (
        <div className="mt-8 space-y-4 border-t border-zinc-200 dark:border-zinc-800 pt-6">
            <h3 className="text-lg font-bold flex items-center gap-2 text-zinc-800 dark:text-zinc-200">
                <History size={20} className="text-blue-500" />
                Historique des phases
            </h3>
            <div className="space-y-0 mt-4">
                {history.map((h, i) => (
                    <div key={h.id} className="flex gap-4 text-left">
                        <div className="flex flex-col items-center mt-1 shrink-0">
                            <div className="w-4 h-4 bg-blue-100 dark:bg-blue-900 border-2 border-blue-500 rounded-full z-10" />
                            {i !== history.length - 1 && <div className="w-0.5 h-12 bg-zinc-200 dark:bg-zinc-800 -mt-1" />}
                        </div>
                        <div className="pb-6">
                            <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{h.phase}</p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                {new Date(h.createdAt).toLocaleString()} • Avancement: {h.progress}% • Action par: {h.updatedBy || "Système"}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PhaseHistory;
