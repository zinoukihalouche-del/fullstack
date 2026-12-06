import { useState } from "react";
import { XIcon } from "lucide-react";
import { useSelector } from "react-redux";

const CreateProjectDialog = ({ isDialogOpen, setIsDialogOpen, onCreated }) => {

    const user = useSelector((state) => state.auth.user);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        pole: "Commercial",
        typeDemande: "Création",
        due_date: "",
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            alert("Vous devez être connecté pour soumettre une demande");
            return;
        }

        try {
            setIsSubmitting(true);

            const res = await fetch("https://fullstack-production-58fc9774.up.railway.app/api/procedures/fdb", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    name: formData.name,
                    description: formData.description,
                    pole: formData.pole,
                    typeDemande: formData.typeDemande,
                    due_date: formData.due_date,
                    responsableId: user.id,
                    user: {
                        id: user.id,
                        email: user.email,
                        role: user.role,
                        nom: user.nom,
                        prenom: user.prenom,
                    },
                }),
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message || "Erreur lors de la soumission");

            alert("Demande soumise avec succès !");

            setFormData({
                name: "",
                description: "",
                pole: "Commercial",
                typeDemande: "Création",
                due_date: "",
            });

            setIsDialogOpen(false);
            if (onCreated) onCreated();

        } catch (error) {
            console.error(error);
            alert(error.message || "Erreur lors de la soumission");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isDialogOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/20 backdrop-blur flex items-center justify-center text-left z-50">
            <div className="bg-white border border-zinc-200 rounded-xl p-6 w-full max-w-lg text-zinc-900 relative max-h-[90vh] overflow-y-auto">

                <button
                    className="absolute top-3 right-3 text-zinc-500 hover:text-zinc-700"
                    onClick={() => setIsDialogOpen(false)}
                >
                    <XIcon className="size-5" />
                </button>

                <h2 className="text-xl font-medium mb-1">Soumettre une Fiche de Besoin</h2>
                <p className="text-sm text-zinc-500 mb-4">
                    Remplissez le formulaire ci-dessous pour soumettre votre demande.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block text-sm font-medium mb-1">Titre de la demande</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="Ex: Mise à jour procédure commerciale"
                            className="w-full px-3 py-2 rounded border border-zinc-300 mt-1 text-sm"
                            required
                            title="Ce champ est obligatoire"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Décrivez votre demande en détail"
                            className="w-full px-3 py-2 rounded border border-zinc-300 mt-1 text-sm h-20"
                            required
                            title="Ce champ est obligatoire"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Pôle d'Activité</label>
                            <select
                                value={formData.pole}
                                onChange={(e) => setFormData({ ...formData, pole: e.target.value })}
                                className="w-full px-3 py-2 rounded border border-zinc-300 mt-1 text-sm"
                            >
                                <option value="Commercial">Commercial</option>
                                <option value="Technique">Technique</option>
                                <option value="Management">Management</option>
                                <option value="Support">Fonction Support</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">Type de demande</label>
                            <select
                                value={formData.typeDemande}
                                onChange={(e) => setFormData({ ...formData, typeDemande: e.target.value })}
                                className="w-full px-3 py-2 rounded border border-zinc-300 mt-1 text-sm"
                            >
                                <option value="Création">Création</option>
                                <option value="Modification">Modification</option>
                                <option value="Annulation">Annulation</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Date d'échéance</label>
                        <input
                            type="date"
                            value={formData.due_date}
                            min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                            className="w-full px-3 py-2 rounded border border-zinc-300 mt-1 text-sm"
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2 text-sm">
                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(false)}
                            className="px-4 py-2 rounded border border-zinc-300 hover:bg-zinc-200"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white font-bold disabled:opacity-70"
                        >
                            {isSubmitting ? "Envoi en cours..." : "Soumettre la demande"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default CreateProjectDialog;