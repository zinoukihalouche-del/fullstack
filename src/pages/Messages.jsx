import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { format } from 'date-fns';
import { Mail, CheckCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';

const Messages = () => {
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    
    const user = useSelector((state) => state.auth.user);
    const token = localStorage.getItem("token");

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${token}` }
                };
                const { data } = await axios.get("https://fullstack-production-58fc9774.up.railway.app/api/contact", config);
                setMessages(data);
            } catch (error) {
                console.error(error);
                toast.error("Erreur lors de la récupération des messages");
            } finally {
                setIsLoading(false);
            }
        };

        if (user && user.role === 'ADMIN') {
            fetchMessages();
        }
    }, [user, token]);

    const handleMarkAsRead = async (id) => {
        try {
            const config = {
                headers: { Authorization: `Bearer ${token}` }
            };
            await axios.put(`https://fullstack-production-58fc9774.up.railway.app/api/contact/${id}/read`, {}, config);
            setMessages(messages.map(m => m.id === id ? { ...m, isRead: true } : m));
            toast.success("Message marqué comme lu");
        } catch (error) {
            console.error(error);
            toast.error("Erreur lors de la mise à jour");
        }
    };

    const filteredMessages = messages.filter(m => 
        m.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.objet.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto min-h-screen">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-white flex items-center gap-3">
                        <Mail className="text-blue-600" size={32} />
                        Messages reçus
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-2">
                        Consultez et gérez les demandes de contact envoyées par les utilisateurs.
                    </p>
                </div>
                
                <div className="relative w-full md:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                    <input
                        type="text"
                        placeholder="Rechercher..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full md:w-64 pl-10 pr-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                </div>
            ) : filteredMessages.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-12 text-center">
                    <Mail className="mx-auto text-zinc-300 dark:text-zinc-600 mb-4" size={48} />
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">Aucun message trouvé</h3>
                    <p className="text-zinc-500 dark:text-zinc-400">
                        Vous n'avez aucun message correspondant à votre recherche.
                    </p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredMessages.map((message) => (
                        <div 
                            key={message.id} 
                            className={`bg-white dark:bg-zinc-900 border rounded-2xl p-5 transition-all ${
                                !message.isRead 
                                    ? 'border-blue-200 dark:border-blue-900 shadow-sm bg-blue-50/50 dark:bg-blue-900/10' 
                                    : 'border-zinc-200 dark:border-zinc-800'
                            }`}
                        >
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                                <div>
                                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white flex items-center gap-2">
                                        {message.nom} {message.prenom}
                                        {!message.isRead && (
                                            <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 text-xs px-2 py-0.5 rounded-full font-medium">Nouveau</span>
                                        )}
                                    </h3>
                                    <div className="flex items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                                        <a href={`mailto:${message.email}`} className="hover:text-blue-500 hover:underline">{message.email}</a>
                                        {message.phone && (
                                            <>
                                                <span>•</span>
                                                <a href={`tel:${message.phone}`} className="hover:text-blue-500 hover:underline">{message.phone}</a>
                                            </>
                                        )}
                                        <span>•</span>
                                        <span>{format(new Date(message.createdAt), "dd/MM/yyyy HH:mm")}</span>
                                    </div>
                                </div>
                                
                                {!message.isRead ? (
                                    <button 
                                        onClick={() => handleMarkAsRead(message.id)}
                                        className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl text-sm font-medium transition-colors"
                                    >
                                        <CheckCircle size={16} />
                                        Marquer comme lu
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-2 px-4 py-2 text-zinc-400 dark:text-zinc-500 text-sm font-medium">
                                        <CheckCircle size={16} />
                                        Lu
                                    </div>
                                )}
                            </div>
                            
                            <div className="bg-zinc-50 dark:bg-zinc-950/50 rounded-xl p-4 border border-zinc-100 dark:border-zinc-800/50">
                                <div className="font-semibold text-zinc-700 dark:text-zinc-300 mb-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
                                    Objet: {message.objet}
                                </div>
                                <p className="text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap">
                                    {message.message}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Messages;
