import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { Outlet } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { loadTheme } from '../features/themeSlice'

const Layout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true)
    const dispatch = useDispatch()

    useEffect(() => {
        dispatch(loadTheme())
    }, [dispatch])

    return (
        <div className="flex bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100">

            {/* Sidebar */}
            <Sidebar
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
            />

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-screen">

                {/* Navbar */}
                <Navbar
                    isSidebarOpen={isSidebarOpen}
                    setIsSidebarOpen={setIsSidebarOpen}
                />

                {/* Page Content */}
                <div className="flex-1 h-full overflow-y-scroll bg-zinc-50 dark:bg-zinc-950">
                    <Outlet />
                </div>

            </div>

        </div>
    )
}

export default Layout