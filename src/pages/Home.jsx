import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";
import html2pdf from "html2pdf.js";
import {
    BookOpen,
    ArrowRight,
    CheckCircle2,
    Clock,
    Search,
    BarChart3,
    Layers,
    ShieldCheck,
    LifeBuoy,
    Zap,
    Server,
    Briefcase,
    Download,
    Printer,
    FileText,
    History,
    X
} from "lucide-react";
import { Link } from "react-router-dom";
import CaptureImg from "../assets/home.jpg";
import LogoAT from "../assets/algerie_telecom.png";
import PhaseHistory from "../components/PhaseHistory";

const API = "https://fullstack-production-58fc9774.up.railway.app/api";

const Home = () => {
    const [selectedPole, setSelectedPole] = useState(null);
    const [selectedProcedure, setSelectedProcedure] = useState(null);
    const [procedures, setProcedures] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showPhases, setShowPhases] = useState(false);
    const pdfRef = useRef(null);

    const user = useSelector((state) => state?.auth?.user);

    const fetchProcedures = async () => {
        try {
            const res = await fetch(`${API}/procedures`);
            const data = await res.json();
            if (res.ok) {
                setProcedures(data.data || []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchProcedures();
    }, []);

    const filteredProcedures = procedures.filter(p => {
        const matchesPole = selectedPole ? p.pole === selectedPole : true;
        const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.description?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesPole && matchesSearch;
    });

    const handleDownloadPDF = () => {
        if (!pdfRef.current) return;
        const element = pdfRef.current;
        const opt = {
            margin: [10, 10, 10, 10],
            filename: `procedure_${selectedProcedure?.name?.replace(/\s+/g, '_') || 'document'}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2, 
                useCORS: true,
                onclone: (clonedDoc) => {
                    // Remove all existing styles/stylesheets to get rid of oklch variables
                    const styles = clonedDoc.querySelectorAll('style, link[rel="stylesheet"]');
                    styles.forEach(el => el.remove());

                    // Inject clean, standard styles compatible with html2canvas
                    const style = clonedDoc.createElement('style');
                    style.innerHTML = `
                        #procedure-content {
                            font-family: Arial, sans-serif;
                            padding: 20px !important;
                            background-color: #ffffff !important;
                            color: #1a1a1a !important;
                            width: 100% !important;
                            max-width: 100% !important;
                            overflow: hidden !important;
                            box-sizing: border-box !important;
                        }
                        #procedure-content * {
                            max-width: 100% !important;
                            box-sizing: border-box !important;
                        }
                        .border-b {
                            border-bottom: 2px solid #e2e8f0 !important;
                            padding-bottom: 15px !important;
                            margin-bottom: 20px !important;
                        }
                        .flex {
                            display: flex !important;
                            justify-content: space-between !important;
                            align-items: center !important;
                        }
                        h2.text-3xl {
                            color: #1e3a8a !important;
                            font-size: 24px !important;
                            font-weight: 800 !important;
                            margin: 0 0 5px 0 !important;
                        }
                        .border-b > div {
                            min-width: 0 !important;
                        }
                        #procedure-content h2,
                        #procedure-content h3,
                        #procedure-content p,
                        #procedure-content span,
                        #procedure-content div {
                            overflow-wrap: anywhere !important;
                            word-break: break-word !important;
                        }
                        .text-sm {
                            font-size: 12px !important;
                            color: #64748b !important;
                            margin: 0 !important;
                        }
                        .grid-cols-2 {
                            display: grid !important;
                            grid-template-columns: 1fr 1fr !important;
                            gap: 15px !important;
                            margin-bottom: 25px !important;
                        }
                        .grid-cols-2 > div {
                            padding: 12px 15px !important;
                            background-color: #f8fafc !important;
                            border: 1px solid #e2e8f0 !important;
                            border-radius: 8px !important;
                        }
                        .grid-cols-2 p {
                            font-size: 10px !important;
                            color: #64748b !important;
                            text-transform: uppercase !important;
                            font-weight: 700 !important;
                            margin: 0 0 4px 0 !important;
                        }
                        .grid-cols-2 .font-semibold {
                            font-size: 13px !important;
                            font-weight: 600 !important;
                            color: #0f172a !important;
                            margin: 0 !important;
                        }
                        .space-y-4 {
                            margin-top: 20px !important;
                        }
                        .space-y-4 h3 {
                            font-size: 16px !important;
                            font-weight: 700 !important;
                            color: #0f172a !important;
                            border-bottom: 2px solid #e2e8f0 !important;
                            padding-bottom: 6px !important;
                            margin: 0 0 10px 0 !important;
                        }
                        .prose {
                            font-size: 13px !important;
                            line-height: 1.6 !important;
                            color: #334155 !important;
                            width: 100% !important;
                            max-width: 100% !important;
                            text-align: left !important;
                            white-space: pre-wrap !important;
                            overflow-wrap: anywhere !important;
                            word-break: break-word !important;
                            margin: 0 !important;
                        }
                        .text-center {
                            text-align: center !important;
                            margin-top: 40px !important;
                            font-size: 10px !important;
                            color: #94a3b8 !important;
                            border-top: 1px solid #e2e8f0 !important;
                            padding-top: 15px !important;
                        }
                        /* Hide the SVG icon wrapper as icons can cause html2canvas to fail */
                        .w-16.h-16 {
                            display: none !important;
                        }
                    `;
                    clonedDoc.head.appendChild(style);
                }
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        html2pdf().from(element).set(opt).save();
    };

    const handlePrint = () => {
        if (!pdfRef.current) return;
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Impression - ${selectedProcedure?.name}</title>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #333; line-height: 1.6; }
                        h1 { color: #1e3a8a; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
                        h2 { color: #2563eb; margin-top: 30px; }
                        .meta { margin-bottom: 30px; padding: 15px; background-color: #f8fafc; border-radius: 8px; font-size: 14px; }
                        .meta strong { color: #475569; }
                        .content { margin-top: 20px; }
                        .footer { margin-top: 50px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e5e7eb; padding-top: 20px; }
                    </style>
                </head>
                <body>
                    <h1>${selectedProcedure?.name}</h1>
                    <div class="meta">
                        <p><strong>Pôle :</strong> ${selectedProcedure?.pole || 'N/A'}</p>
                        <p><strong>Type :</strong> ${selectedProcedure?.typeDemande || 'N/A'}</p>
                        <p><strong>Date de diffusion :</strong> ${selectedProcedure?.diffusedAt ? new Date(selectedProcedure.diffusedAt).toLocaleDateString() : 'N/A'}</p>
                        <p><strong>Responsable :</strong> ${selectedProcedure?.user?.prenom} ${selectedProcedure?.user?.nom || 'N/A'}</p>
                    </div>
                    <div class="content">
                        <h2>Description</h2>
                        <p>${selectedProcedure?.description || 'Aucune description fournie.'}</p>
                    </div>
                    <div class="footer">
                        Document officiel généré depuis le portail de gestion des procédures - Algérie Télécom
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    };

    const poles = [
        { id: "Support", name: "Fonction Support", icon: LifeBuoy, color: "blue", desc: "Maintenance & Assistance" },
        { id: "Technique", name: "Technique", icon: Server, color: "blue", desc: "Fibre & Infrastructure" },
        { id: "Commercial", name: "Commercial", icon: Zap, color: "blue", desc: "Offres & Acquisition" },
        { id: "Management", name: "Management", icon: Briefcase, color: "blue", desc: "Gestion & RH" },
    ];

    return (
        <div className="w-full bg-zinc-50 dark:bg-zinc-950 min-h-screen">

            {/* HERO SECTION */}
            <div className="relative w-full min-h-[500px] md:min-h-[600px] flex items-center overflow-hidden py-16 md:py-24">
                <img
                    src={CaptureImg}
                    alt="Banner"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent"></div>

                <div className="relative z-10 max-w-6xl mx-auto px-6 w-full">
                    <div className="max-w-2xl space-y-8">
                        <div className="flex items-center gap-4">
                            <img
                                src={LogoAT}
                                alt="Algérie Télécom"
                                className="h-16 md:h-20 w-auto object-contain drop-shadow-xl brightness-0 invert"
                            />
                        </div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-wider">
                            <ShieldCheck size={14} />
                            Espace Certifié
                        </div>
                        <h1 className="text-4xl md:text-7xl font-black text-white tracking-tight leading-[1.1]">
                            Hub Central des <br />
                            <span className="text-blue-500 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-blue-600">Procédures</span>
                        </h1>
                        <p className="text-zinc-400 text-lg md:text-xl max-w-xl">
                            Accédez à la base de connaissances officielle, consultez les procédures approuvées et suivez l'évolution des standards de votre organisation.
                        </p>

                    </div>
                </div>
            </div>

            {/* POLES SECTION */}
            <div className="max-w-6xl mx-auto px-6 -mt-16 relative z-20">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {poles.map((pole) => (
                        <div
                            key={pole.id}
                            className={`group bg-white dark:bg-zinc-900 p-6 rounded-3xl shadow-2xl transition-all duration-300 border-2 flex flex-col gap-4 ${selectedPole === pole.id
                                ? "border-blue-500 scale-105 ring-4 ring-blue-500/10"
                                : "border-transparent hover:border-zinc-200 dark:hover:border-zinc-800"
                                }`}
                        >
                            <button
                                onClick={() => setSelectedPole(selectedPole === pole.id ? null : pole.id)}
                                className="text-left flex flex-col gap-4"
                            >
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center bg-${pole.color}-500/10 text-${pole.color}-500 group-hover:scale-110 transition-transform duration-300`}>
                                    <pole.icon size={28} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-zinc-900 dark:text-white text-lg tracking-tight">{pole.name}</h3>
                                    <p className="text-zinc-500 text-xs mt-1 font-medium">{pole.desc}</p>
                                </div>
                                {selectedPole === pole.id && (
                                    <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                )}
                            </button>

                            {/* Consulter Button */}
                            <Link
                                to={`/procedure?pole=${pole.id}`}
                                className="mt-2 w-full py-2.5 px-4 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors"
                            >
                                <BookOpen size={16} />
                                Consulter
                            </Link>
                        </div>
                    ))}
                </div>
            </div>

            {/* CONTENT */}
            <div className="max-w-6xl mx-auto px-6 py-16 space-y-10">

                <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
                    <div>
                        <h2 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
                            {selectedPole ? `Procédures : ${poles.find(p => p.id === selectedPole)?.name}` : "Toutes les Procédures"}
                        </h2>
                        <p className="text-zinc-500 dark:text-zinc-400 mt-1">
                            {selectedPole
                                ? `Affichage des méthodes validées par le pôle ${selectedPole}.`
                                : "Consultez les dernières méthodes de travail validées par la direction."
                            }
                        </p>
                    </div>
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Rechercher une procédure..."
                            className="w-full pl-10 pr-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        />
                    </div>
                </div>

                {/* Projects Grid */}
                {filteredProcedures.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                        <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center text-zinc-400">
                            <Layers size={32} />
                        </div>
                        <p className="text-zinc-500 dark:text-zinc-400 font-medium">
                            {selectedPole
                                ? `Aucune procédure trouvée pour le pôle ${selectedPole}.`
                                : "Aucune procédure approuvée n'est disponible pour le moment."
                            }
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredProcedures.map((project) => (
                            <button
                                onClick={() => setSelectedProcedure(project)}
                                key={project.id}
                                className="group text-left bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:border-blue-500/30 transition-all flex flex-col justify-between w-full min-w-0 overflow-hidden"
                            >
                                <div className="w-full min-w-0">
                                    <div className="flex justify-between items-start gap-4 mb-4 min-w-0">
                                        <div className="w-12 h-12 shrink-0 bg-blue-50 dark:bg-blue-500/10 text-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                            <Layers size={24} />
                                        </div>
                                        <div className="flex flex-col items-end gap-1 min-w-0 max-w-[65%]">
                                            <span className="px-2 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 text-[10px] font-bold uppercase rounded-md tracking-wider shrink-0">
                                                Approuvé
                                            </span>
                                            {project.reference && (
                                                <span className="text-[9px] font-black text-blue-500 uppercase tracking-tighter max-w-full break-all text-right">{project.reference}</span>
                                            )}
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold text-zinc-900 dark:text-white group-hover:text-blue-600 transition-colors break-words [overflow-wrap:anywhere] [word-break:break-word]">
                                        {project.name}
                                    </h3>
                                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 line-clamp-3 leading-relaxed break-words [overflow-wrap:anywhere] [word-break:break-word]">
                                        {project.description}
                                    </p>
                                </div>

                                <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-end justify-between gap-3 text-xs font-medium min-w-0">
                                    <div className="flex flex-col gap-2 text-zinc-500 dark:text-zinc-400 min-w-0 max-w-[75%]">
                                        <div className="flex items-start gap-2 min-w-0">
                                            <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                                            <span className="break-words [overflow-wrap:anywhere]">Validé le : {project.completedAt ? new Date(project.completedAt).toLocaleDateString() : '—'}</span>
                                        </div>
                                        <div className="flex items-start gap-2 min-w-0">
                                            <Clock size={14} className="text-purple-500 shrink-0 mt-0.5" />
                                            <span className="break-words [overflow-wrap:anywhere]">Diffusé le : {project.diffusedAt ? new Date(project.diffusedAt).toLocaleDateString() : '—'}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1 text-blue-600 font-bold group-hover:translate-x-1 transition-transform pb-1 shrink-0">
                                        Consulter
                                        <ArrowRight size={14} />
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* PRESENTATION SECTION */}
            <div className="max-w-6xl mx-auto px-6 pb-20">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-10 md:p-16 shadow-xl relative overflow-hidden text-center">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl rounded-full -mr-32 -mt-32"></div>
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 blur-3xl rounded-full -ml-32 -mb-32"></div>

                    <div className="relative z-10 max-w-3xl mx-auto space-y-6">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 text-xs font-bold uppercase tracking-widest">
                            À propos du portail
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 dark:text-white tracking-tight">
                            Présentation de la Cellule Procédures
                        </h2>
                        <div className="w-20 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
                        <p className="text-zinc-600 dark:text-zinc-400 text-lg leading-relaxed">
                            Ce portail centralise l'ensemble du patrimoine procédural de l'organisation. La Cellule Procédures a pour mission de garantir la clarté, la fiabilité et l'accessibilité des méthodes de travail pour tous les collaborateurs.
                        </p>
                        <p className="text-zinc-500 dark:text-zinc-500 text-sm leading-relaxed italic">
                            En digitalisant nos processus, nous favorisons une culture de l'excellence, facilitons l'intégration des nouveaux arrivants et assurons une continuité de service optimale à travers tous nos pôles d'activité.
                        </p>
                    </div>
                </div>
            </div>

            {/* Modal de Lecture et Téléchargement */}
            {selectedProcedure && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-sm">
                    <div className="bg-white dark:bg-zinc-900 w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

                        {/* Header Modal */}
                        <div className="flex items-center justify-between p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
                            <h3 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                                <BookOpen className="text-blue-500" size={24} />
                                Consultation de la Procédure
                            </h3>
                            <button
                                onClick={() => setSelectedProcedure(null)}
                                className="p-2 bg-zinc-200/50 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 rounded-full text-zinc-600 dark:text-zinc-400 transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Contenu Scrollable */}
                        <div className="overflow-y-auto flex-1">
                            <div id="procedure-content" ref={pdfRef} className="w-full max-w-full overflow-hidden p-8 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 pb-2">
                                <div className="mb-8 border-b border-zinc-200 dark:border-zinc-800 pb-6 flex items-center justify-between gap-6 min-w-0">
                                    <div className="min-w-0 flex-1">
                                        <h2 className="text-3xl font-black text-blue-900 dark:text-blue-400 mb-2 break-words [overflow-wrap:anywhere] [word-break:break-word]">{selectedProcedure.name}</h2>
                                        <p className="text-sm text-zinc-500 font-medium break-words [overflow-wrap:anywhere] [word-break:break-word]">Référence : {selectedProcedure.reference || `PROC-${selectedProcedure.id?.toString().slice(0, 4)}`} • Approuvé</p>
                                    </div>
                                    <div className="w-16 h-16 shrink-0 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                                        <FileText size={32} />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 min-w-0">
                                    <div className="p-4 min-w-0 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider mb-1">Pôle / Structure</p>
                                        <p className="font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">{selectedProcedure.pole || "Non défini"}</p>
                                    </div>
                                    <div className="p-4 min-w-0 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider mb-1">Date de diffusion</p>
                                        <p className="font-semibold break-words [overflow-wrap:anywhere]">{selectedProcedure.diffusedAt ? new Date(selectedProcedure.diffusedAt).toLocaleDateString() : "N/A"}</p>
                                    </div>
                                    <div className="p-4 min-w-0 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider mb-1">Type de procédure</p>
                                        <p className="font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">{selectedProcedure.typeDemande || "Standard"}</p>
                                    </div>
                                    <div className="p-4 min-w-0 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800">
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider mb-1">Auteur / Responsable</p>
                                        <p className="font-semibold break-words [overflow-wrap:anywhere] [word-break:break-word]">{selectedProcedure.user?.prenom} {selectedProcedure.user?.nom || "Administration"}</p>
                                    </div>
                                </div>

                                <div className="space-y-4 min-w-0">
                                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white border-b border-zinc-200 dark:border-zinc-800 pb-2">Contenu et Description</h3>
                                    <div className="prose prose-sm dark:prose-invert w-full max-w-full min-w-0 text-left text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere] [word-break:break-word] min-h-[200px]">
                                        {selectedProcedure.description || "Aucun contenu détaillé n'a été fourni pour cette procédure."}
                                    </div>
                                </div>

                                <div className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-400">
                                    Document officiel - Généré depuis le portail Hub Procédures - Algérie Télécom
                                </div>
                            </div>
                            
                            <div className="px-8 pb-8 bg-white dark:bg-zinc-900">
                                <button 
                                    onClick={() => setShowPhases(!showPhases)}
                                    className="px-4 py-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl font-bold transition-colors text-sm flex items-center gap-2"
                                >
                                    <History size={16} />
                                    {showPhases ? "Masquer l'historique" : "Historique des phases"}
                                </button>
                                {showPhases && <PhaseHistory projetId={selectedProcedure.projetId || selectedProcedure.id} />}
                            </div>
                        </div>

                        {/* Footer Modal - Actions */}
                        <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex justify-between items-center">
                            {!user ? (
                                <p className="text-sm text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-500/10 px-4 py-2 rounded-lg flex items-center gap-2">
                                    <ShieldCheck size={16} />
                                    Veuillez vous connecter pour télécharger ou imprimer.
                                </p>
                            ) : (
                                <div className="flex gap-4 ml-auto">
                                    <button
                                        onClick={handlePrint}
                                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors shadow-sm cursor-pointer"
                                    >
                                        <Printer size={18} />
                                        Imprimer
                                    </button>
                                    <button
                                        onClick={handleDownloadPDF}
                                        className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20 active:scale-95 cursor-pointer"
                                    >
                                        <Download size={18} />
                                        Télécharger (PDF)
                                    </button>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;