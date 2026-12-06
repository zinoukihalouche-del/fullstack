import { useState, useEffect } from "react";
import { XIcon } from "lucide-react";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

const EditRequestDialog = ({ isOpen, setIsOpen, request, onUpdateSuccess }) => {

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        pole: "Commercial",
        due_date: "",
        typeDemande: "Création"
    });

const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (request) {
            setFormData({
                name: request.name || "",
                description: request.description || "",
                pole: request.pole || "Commercial",
                due_date: request.due_date ? request.due_date.split('T')[0] : "",
                typeDemande: request.typeDemande || "Création",
                responsableId: request.responsableId || ""
            });
        }
    }, [request]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setIsSubmitting(true);

            const res = await fetch(`${API}/procedures/fdb/${request.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${getToken()}`
                },
                body: JSON.stringify(formData),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "La mise à jour a échoué");
            }

            onUpdateSuccess(data.data);
            setIsOpen(false);

        } catch (error) {
            console.error(error);
            alert(error.message || "Erreur lors de la mise à jour");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/20 backdrop-blur flex items-center justify-center text-left z-50 p-4">
            <div className="bg-white border border-zinc-200 rounded-xl p-6 w-full max-w-lg text-zinc-900 relative shadow-2xl">

                <button
                    className="absolute top-3 right-3 text-zinc-500 hover:text-zinc-700"
                    onClick={() => setIsOpen(false)}
                >
                    <XIcon className="size-5" />
                </button>

                <h2 className="text-xl font-bold mb-1 text-blue-600">Modifier la fiche de besoin</h2>
                <p className="text-sm text-zinc-500 mb-4 font-medium">
                    Ajustez les détails de la demande.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block text-sm mb-1 font-bold text-zinc-700 uppercase tracking-wider text-[10px]">Titre de la demande</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm outline-none"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm mb-1 font-bold text-zinc-700 uppercase tracking-wider text-[10px]">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm h-24 outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-1 font-bold text-zinc-700 uppercase tracking-wider text-[10px]">Pôle d'Activité</label>
                            <select
                                value={formData.pole}
                                onChange={(e) =>
                                    setFormData({ ...formData, pole: e.target.value })
                                }
                                className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm outline-none"
                            >
                                <option value="Commercial">Commercial</option>
                                <option value="Technique">Technique</option>
                                <option value="Management">Management</option>
                                <option value="Support">Fonction Support</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm mb-1 font-bold text-zinc-700 uppercase tracking-wider text-[10px]">Type de demande</label>
                            <select
                                value={formData.typeDemande}
                                onChange={(e) => setFormData({ ...formData, typeDemande: e.target.value })}
                                className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm outline-none"
                            >
                                <option value="Création">Création</option>
                                <option value="Modification">Modification</option>
                                <option value="Annulation">Annulation</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-sm mb-1 font-bold text-zinc-700 uppercase tracking-wider text-[10px]">Date d'échéance</label>
                            <input
                                type="date"
                                value={formData.due_date}
                                min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                className="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-zinc-50 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 text-sm">
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="px-6 py-2 rounded-xl border border-zinc-200 hover:bg-zinc-100 transition-all font-bold text-zinc-600"
                        >
                            Annuler
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all font-bold shadow-lg shadow-blue-500/20 active:scale-95"
                        >
                            {isSubmitting ? "Enregistrement..." : "Enregistrer"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default EditRequestDialog;
