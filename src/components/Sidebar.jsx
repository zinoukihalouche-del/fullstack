import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'


import ProjectSidebar from './ProjectsSidebar'
import LogoAT from "../assets/algerie_telecom.png";

import {
    FolderOpenIcon,
    LayoutDashboardIcon,
    SettingsIcon,
    UsersIcon,
    HomeIcon,
    InfoIcon,
    MailIcon
} from 'lucide-react'

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {

    // ✅ SAFE USER ACCESS
    const user = useSelector((state) => state?.auth?.user)
    const role = user?.role || "GUEST"

    const menuItems = [
        { name: 'Accueil', href: '/', icon: HomeIcon },

        // 🔥 ADMIN & INTERVENANT UNIQUEMENT
        ...((role === "ADMIN" || role === "INTERVENANT") ? [
            { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboardIcon },
        ] : []),

        // 🔥 ADMIN UNIQUEMENT
        ...(user?.role === "ADMIN" ? [
            { name: 'Utilisateurs', href: '/users', icon: UsersIcon },
        ] : []),

        // 🔥 USER UNIQUEMENT
        ...(role === "USER" ? [
            { name: 'Fiches de besoin', href: '/projects', icon: FolderOpenIcon },
        ] : []),
        { name: 'Équipe', href: '/team', icon: UsersIcon },
        ...(role === "ADMIN" ? [
            { name: 'Messages', href: '/messages', icon: MailIcon },
        ] : [
            { name: 'Contact', href: '/contact', icon: MailIcon },
        ]),
        { name: 'À propos', href: '/about-us', icon: InfoIcon },
    ];

    const sidebarRef = useRef(null)

    useEffect(() => {
        function handleClickOutside(event) {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
                setIsSidebarOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [setIsSidebarOpen])

    return (
        <div
            ref={sidebarRef}
            className={`
                z-10 min-w-68 flex flex-col h-screen border-r
                bg-white border-gray-200
                max-sm:absolute transition-all
                ${isSidebarOpen ? 'left-0' : '-left-full'}
            `}
        >

            <div className="flex items-center gap-4 px-6 h-[70px] border-b border-gray-200">
                <img
                    src={LogoAT}
                    alt="Algérie Télécom"
                    className="w-16 h-16 object-contain"
                />
                <div className="min-w-0">
                    <p className="font-black text-gray-900 text-xs leading-[1.1] tracking-tighter uppercase">
                        Portail des procedures
                    </p>
                </div>
            </div>

            <div className='flex-1 overflow-y-scroll no-scrollbar flex flex-col'>

                <div className='p-4 space-y-1'>

                    {menuItems.map((item) => (
                        <NavLink
                            to={item.href}
                            key={item.name}
                            className={({ isActive }) =>
                                `
                                flex items-center gap-3 py-2 px-4 rounded-md text-sm transition-all
                                ${isActive
                                    ? "bg-blue-50 text-blue-600 border-l-4 border-blue-500"
                                    : "text-zinc-700 hover:bg-blue-50 hover:text-blue-600"
                                }
                                `
                            }
                        >
                            <item.icon size={16} />
                            <p className='truncate'>{item.name}</p>
                        </NavLink>
                    ))}

                    {/* 🔥 HIDDEN FOR VISITOR */}
                    {(role !== "VISITOR" && role !== "GUEST") && (
                        <NavLink
                            to="/settings"
                            className={({ isActive }) =>
                                `
                                flex items-center gap-3 py-2 px-4 rounded-md text-sm transition-all
                                ${isActive
                                    ? "bg-blue-50 text-blue-600 border-l-4 border-blue-500"
                                    : "text-zinc-700 hover:bg-blue-50 hover:text-blue-600"
                                }
                                `
                            }
                        >
                            <SettingsIcon size={16} />
                            <p className='truncate'>Mon Compte</p>
                        </NavLink>
                    )}

                </div>


                {/* 🔥 HIDDEN FOR USER & VISITOR */}
                {(role === "ADMIN" || role === "INTERVENANT") && <ProjectSidebar />}

            </div>

        </div>
    )
}

export default Sidebar