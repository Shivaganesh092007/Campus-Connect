import { Outlet } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

function AppLayout() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-screen flex bg-[#f7f8fc]">
            {isAuthenticated && <Sidebar />}

            <div className="flex-1 min-w-0 flex flex-col">
                <Navbar />
                <main className="flex-1">
                    <Outlet />
                </main>
                <footer className="border-t border-slate-200/80 bg-white/80 py-4 mt-8">
                    <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 lg:px-8 text-xs text-slate-500">
                        <p>Campus Connect · Student Knowledge &amp; Community Hub</p>
                        <p className="text-slate-400">Built for campus collaboration</p>
                    </div>
                </footer>
            </div>
        </div>
    );
}

export default AppLayout;
