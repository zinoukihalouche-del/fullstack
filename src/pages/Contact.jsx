import { useState } from "react";
import toast from "react-hot-toast";
import { Phone, Mail, MapPin, Send, MessageSquare, Clock, Globe } from "lucide-react";
import Capture from "../assets/Capture3.PNG";
import axios from "axios";

const Contact = () => {
    const [form, setForm] = useState({
        nom: "",
        prenom: "",
        email: "",
        phone: "",
        objet: "",
        message: ""
    });

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.nom || !form.prenom || !form.email || !form.objet || !form.message) {
            toast.error("Veuillez remplir tous les champs obligatoires");
            return;
        }

        setIsSubmitting(true);
        toast.loading("Envoi de votre message...");

        try {
            await axios.post("https://fullstack-production-58fc9774.up.railway.app/api/contact", form);
            toast.dismiss();
            toast.success("Message envoyé avec succès ! ");
            setForm({ nom: "", prenom: "", email: "", phone: "", objet: "", message: "" });
        } catch (error) {
            console.error(error);
            toast.dismiss();
            toast.error("Erreur lors de l'envoi du message. Veuillez réessayer.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-zinc-50 dark:bg-zinc-950 min-h-screen pb-20">
            {/* HERO SECTION */}
            <div
                className="relative w-full h-[300px] bg-cover bg-center overflow-hidden"
                style={{ backgroundImage: `url(${Capture})` }}
            >
                <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-zinc-50 dark:to-zinc-950"></div>

                <div className="relative z-10 max-w-6xl mx-auto px-6 h-full flex flex-col justify-center items-center text-center">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                        Comment pouvons-nous vous aider ?
                    </h1>
                    <p className="text-zinc-300 text-lg mt-4 max-w-2xl">
                        Notre équipe de support est à votre disposition pour répondre à toutes vos questions sur la gestion de vos procédures.
                    </p>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 -mt-16 relative z-20">
                <div className="grid lg:grid-cols-3 gap-8">

                    {/* RIGHT PANEL: CONTACT FORM */}
                    <div className="lg:col-span-3 max-w-3xl mx-auto w-full">
                        <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-xl border border-zinc-100 dark:border-zinc-800 p-8 md:p-10">
                            <div className="mb-8">
                                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white flex items-center gap-3">
                                    <MessageSquare className="text-blue-600" />
                                    Envoyez-nous un message
                                </h2>
                                <p className="text-zinc-500 dark:text-zinc-400 mt-2">
                                    Remplissez le formulaire ci-dessous et notre équipe vous recontactera dans les plus brefs délais.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Nom</label>
                                    <input
                                        type="text"
                                        name="nom"
                                        value={form.nom}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Prénom</label>
                                    <input
                                        type="text"
                                        name="prenom"
                                        value={form.prenom}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Email professionnel</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}

                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Numéro de téléphone</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="+213 000 000 000"
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                    />
                                </div>


                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Objet de la demande</label>
                                    <select
                                        name="objet"
                                        value={form.objet}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none"
                                        required
                                    >
                                        <option value="" disabled>Sélectionnez un sujet</option>
                                        <option value="Mot de passe oublié">Mot de passe oublié / Accès refusé</option>
                                        
                                        <option value="Mise à jour de procédure">Demande de mise à jour d'une procédure existante</option>
                                        <option value="Signaler une erreur de procédure">Signaler une erreur dans une procédure</option>
                                        <option value="Support technique IT">Support technique IT</option>
                                        <option value="Autre">Autre demande</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2 space-y-2">
                                    <label className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">Message</label>
                                    <textarea
                                        name="message"
                                        value={form.message}
                                        onChange={handleChange}
                                        rows={5}
                                        placeholder="Comment pouvons-nous vous aider ?"
                                        className="w-full px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                                        required
                                    />
                                </div>

                                <div className="md:col-span-2 pt-4">
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-lg shadow-blue-500/25 active:scale-[0.98] disabled:opacity-70"
                                    >
                                        {isSubmitting ? (
                                            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        ) : (
                                            <>
                                                <Send size={20} />
                                                Envoyer le message
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;