import { useState, useRef, useEffect } from "react";
import { Search, LogOut, User, Settings, ChevronDown } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import LoginDialog from "./LoginDialog";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../features/authSlice";

const roleLabels = {
    ADMIN: "ADMINISTRATEUR",
    INTERVENANT: "INTERVENANT",
    USER: "UTILISATEUR",
};

const roleStyles = {
    ADMIN: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    INTERVENANT: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    USER: "bg-zinc-100 text-zinc-600 dark:bg-zinc-500/10 dark:text-zinc-400",
};

const Navbar = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const navigate = useNavigate();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
        dispatch(logout());
        setIsDropdownOpen(false);
        navigate('/');
    };

    // Get initials from nom + prenom
    const getInitials = () => {
        if (!user) return "?";
        const nom = user.nom?.charAt(0) || "";
        const prenom = user.prenom?.charAt(0) || "";
        return (prenom + nom).toUpperCase();
    };

    return (
        <>
            <nav className="w-full bg-white dark:bg-zinc-950 border-b border-gray-200 dark:border-zinc-800 py-4 flex justify-center">
                <div className="w-full max-w-6xl flex items-center justify-between px-6">

                    {/* LEFT */}
                    <div className="flex items-center gap-8 w-1/4">
                        {/* Links moved to sidebar */}
                    </div>

                    {/* CENTER */}
                    <div className="flex-1 flex justify-center">
                    </div>

                    {/* RIGHT */}
                    <div className="flex items-center gap-4 relative" ref={dropdownRef}>
                        {user ? (
                            <>
                                {/* Avatar Button */}
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
                                >
                                    {/* Avatar circle */}
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 font-bold text-sm border-2 border-white dark:border-zinc-900 shadow-sm">
                                        {getInitials()}
                                    </div>
                                    <div className="hidden sm:flex flex-col items-start">
                                        <p className="text-sm font-semibold text-zinc-900 dark:text-white leading-tight">
                                            {user.prenom} {user.nom}
                                        </p>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${roleStyles[user.role]}`}>
                                            {roleLabels[user.role] || user.role}
                                        </span>
                                    </div>
                                    <ChevronDown
                                        size={14}
                                        className={`text-zinc-400 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                                    />
                                </button>

                                {/* Dropdown */}
                                {isDropdownOpen && (
                                    <div className="absolute right-0 top-12 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl z-50 overflow-hidden">
                                        
                                        {/* User info header */}
                                        <div className="px-4 py-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-zinc-200 to-zinc-300 dark:from-zinc-700 dark:to-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-200 font-bold text-base border-2 border-white dark:border-zinc-900 shadow-sm">
                                                {getInitials()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-zinc-900 dark:text-white">
                                                    {user.prenom} {user.nom}
                                                </p>
                                                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[150px]">
                                                    {user.pole || "—"}
                                                </p>
                                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${roleStyles[user.role]}`}>
                                                    {roleLabels[user.role] || user.role}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Dropdown has only logout now */}

                                        {/* Logout */}
                                        <div className="p-2 border-t border-zinc-100 dark:border-zinc-800">
                                            <button
                                                onClick={handleLogout}
                                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
                                            >
                                                <LogOut size={16} />
                                                Déconnexion
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <button
                                onClick={() => setIsLoginOpen(true)}
                                className="px-5 py-2 text-sm rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-all"
                            >
                                Se connecter
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            <LoginDialog
                isOpen={isLoginOpen}
                setIsOpen={setIsLoginOpen}
                onLogin={() => { }}
            />
        </>
    );
};

export default Navbar;