import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

function AppLayout() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <Navbar />
            <main className="flex-1">
                <Outlet />
            </main>
            <footer className="border-t border-slate-200 bg-white py-5">
                <div className="mx-auto flex w-full max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
                    <p>Campus Connect · Student Knowledge &amp; Community Hub</p>
                </div>
            </footer>
        </div>
    );
}

export default AppLayout;