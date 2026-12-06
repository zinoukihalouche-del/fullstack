import { useState, useEffect } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
    ChevronRightIcon,
    SettingsIcon,
    KanbanIcon,
    ChartColumnIcon,
    CalendarIcon,
    ArrowRightIcon
} from 'lucide-react';
import { useSelector } from 'react-redux';

const API = "https://fullstack-production-58fc9774.up.railway.app/api";
const getToken = () => localStorage.getItem("token");

const ProjectSidebar = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [projects, setProjects] = useState([]);

    const user = useSelector((state) => state?.auth?.user);

    const fetchProjects = async () => {
        try {
            const res = await fetch(`${API}/procedures/projets`, {
                headers: { Authorization: `Bearer ${getToken()}` }
            });
            const data = await res.json();
            if (res.ok) {
                setProjects(data.data || []);
            }
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        if (user && (user.role === "ADMIN" || user.role === "INTERVENANT")) {
            fetchProjects();
        }
    }, [user]);

    return (
        <div className="mt-6 px-3">
            {/* HEADER */}
            <div className="flex items-center justify-between px-3 py-2">
                <h3 className="text-xs font-medium text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Projets Actifs
                </h3>

                <Link to="/projects">
                    <button className="size-5 text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-zinc-800 rounded flex items-center justify-center transition-colors duration-200">
                        <ArrowRightIcon className="size-3" />
                    </button>
                </Link>
            </div>

            {/* PROJECT LIST */}
            <div className="space-y-1 px-3">
                {projects.map((project) => {
                    const isActive = 
                        location.pathname === "/projectsDetail" && 
                        searchParams.get('id') === String(project.id);

                    return (
                        <Link
                            key={project.id}
                            to={`/projectsDetail?id=${project.id}&tab=tasks`}
                            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
                                isActive
                                    ? "bg-blue-50 text-blue-600 border-l-4 border-blue-500"
                                    : "text-zinc-700 hover:bg-blue-50 hover:text-blue-600"
                            }`}
                        >
                            <div className={`size-2 rounded-full ${isActive ? 'bg-blue-600' : 'bg-blue-400 opacity-60'}`} />
                            <span className="truncate max-w-40 text-sm font-medium">
                                {project.name}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default ProjectSidebar;