import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import Procedure from "./pages/Procedure";
import Team from "./pages/Team";
import ProjectDetails from "./pages/ProjectDetails";
import AboutUs from "./pages/AboutUs";
import Users from "./pages/Users";
import Home from "./pages/Home";
import Contact from "./pages/Contact";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";

import { Toaster } from "react-hot-toast";

const App = () => {
    useEffect(() => {
        const handleInvalid = (event) => {
            const field = event.target;
            if (!field || typeof field.setCustomValidity !== 'function') return;

            if (field.validity.valueMissing) {
                field.setCustomValidity('Veuillez remplir ce champ');
            } else if (field.validity.typeMismatch && field.type === 'email') {
                field.setCustomValidity('Veuillez entrer une adresse email valide');
            } else if (field.validity.patternMismatch) {
                field.setCustomValidity('Veuillez respecter le format requis');
            } else {
                field.setCustomValidity('');
            }
        };

        const handleInput = (event) => {
            const field = event.target;
            if (field && typeof field.setCustomValidity === 'function') {
                field.setCustomValidity('');
            }
        };

        document.addEventListener('invalid', handleInvalid, true);
        document.addEventListener('input', handleInput, true);

        return () => {
            document.removeEventListener('invalid', handleInvalid, true);
            document.removeEventListener('input', handleInput, true);
        };
    }, []);

    const user = useSelector((state) => state.auth.user);

    return (
        <>
            <Toaster />

            <Routes>
                <Route path="/" element={<Layout />}>

                    <Route index element={<Home />} />

                    {/* 🔥 PROTECTED DASHBOARD */}
                    <Route
                        path="dashboard"
                        element={
                            user && (user.role === "ADMIN" || user.role === "INTERVENANT")
                                ? <Dashboard />
                                : <Navigate to="/" />
                        }
                    />

                    {/* 🔥 USERS PAGE (ADMIN ONLY OPTIONAL) */}
                    <Route
                        path="users"
                        element={
                            user?.role === "ADMIN"
                                ? <Users />
                                : <Navigate to="/" />
                        }
                    />

                    <Route path="projects" element={<Procedure />} />
                    <Route path="projectsDetail" element={<ProjectDetails />} />
                    <Route path="team" element={<Team />} />

                    <Route path="about-us" element={<AboutUs />} />
                    <Route path="contact" element={<Contact />} />
                    
                    {/* 🔥 MESSAGES PAGE (ADMIN ONLY) */}
                    <Route
                        path="messages"
                        element={
                            user?.role === "ADMIN"
                                ? <Messages />
                                : <Navigate to="/" />
                        }
                    />

                    {/* 🔥 PROTECTED SETTINGS */}
                    <Route
                        path="settings"
                        element={user ? <Settings /> : <Navigate to="/" />}
                    />

                </Route>
            </Routes>
        </>
    );
};

export default App;