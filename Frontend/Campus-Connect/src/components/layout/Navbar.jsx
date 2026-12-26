import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut } from "lucide-react";
import { ROUTES, getProfileRoute } from "../../constants/routes";
import useAuth from "../../hooks/useAuth";
import { useLogoutMutation } from "../../features/auth/useAuthMutations";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";

function getPageHeading(pathname) {
    if (pathname === ROUTES.HOME) return "Dashboard";
    if (pathname === ROUTES.QUESTIONS) return "Q&A Forum";
    if (pathname === ROUTES.ASK_QUESTION) return "Ask a Question";
    if (pathname.startsWith("/questions/") && pathname.endsWith("/edit")) {
        return "Edit Question";
    }
    if (pathname.startsWith("/questions/")) return "Question Detail";
    if (pathname === ROUTES.DOCUMENTS) return "Study Resources";
    if (pathname === ROUTES.CAMPUS_BUZZ) return "Campus Buzz";
    if (pathname.endsWith("/followers")) return "Followers";
    if (pathname.endsWith("/following")) return "Following";
    if (pathname.startsWith("/users/")) return "Student Profile";
    if (pathname === ROUTES.SETTINGS) return "Account Settings";
    return "Campus Connect";
}

function Navbar() {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const logoutMutation = useLogoutMutation();

    const handleLogout = async () => {
        await logoutMutation.mutateAsync();
        navigate(ROUTES.LOGIN, { replace: true });
    };

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
            <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
                <nav className="flex h-16 items-center justify-between gap-6">
                    {isAuthenticated ? (
                        <div className="flex items-center gap-2.5 min-w-0">
                            <span className="h-2 w-2 rounded-full bg-indigo-500/80" />
                            <span className="text-sm font-semibold text-slate-800 tracking-tight truncate">
                                {getPageHeading(location.pathname)}
                            </span>
                        </div>
                    ) : (
                        <Link
                            to={ROUTES.HOME}
                            className="inline-flex items-center gap-2.5 shrink-0 select-none"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
                                <GraduationCap className="h-5 w-5" />
                            </span>
                            <span className="text-lg font-bold tracking-tight text-slate-900">
                                Campus<span className="text-indigo-600">Connect</span>
                            </span>
                        </Link>
                    )}

                    {isAuthenticated && user ? (
                        <div className="flex items-center gap-3">
                            <Link
                                to={getProfileRoute(user._id)}
                                className="flex items-center gap-2.5 rounded-xl border border-transparent px-2.5 py-1.5 hover:border-slate-200 hover:bg-slate-50 transition-all"
                            >
                                <Avatar
                                    src={user.avatarImage}
                                    name={user.fullName}
                                    size="sm"
                                    className="ring-2 ring-indigo-100"
                                />
                                <div className="leading-tight">
                                    <div className="flex items-center gap-1.5">
                                        <p className="text-sm font-semibold text-slate-800">
                                            {user.fullName}
                                        </p>
                                        <Badge>{user.branch}</Badge>
                                    </div>
                                    <p className="text-xs text-slate-500">
                                        @{user.username}
                                    </p>
                                </div>
                            </Link>

                            <Button
                                onClick={handleLogout}
                                disabled={logoutMutation.isPending}
                                bgColor="bg-red-50 hover:bg-red-100"
                                textColor="text-red-600 hover:text-red-700"
                                className="px-3.5 py-2 border border-red-200 hover:border-red-300 shadow-2xs"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>
                                    {logoutMutation.isPending ? "Logging out..." : "Logout"}
                                </span>
                            </Button>
                        </div>
                    ) : (
                        <ul className="flex items-center gap-1.5">
                            <li>
                                <NavLink
                                    to={ROUTES.LOGIN}
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                                            isActive
                                                ? "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-100"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                        }`
                                    }
                                >
                                    Login
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    to={ROUTES.REGISTER}
                                    className={({ isActive }) =>
                                        `px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150 ${
                                            isActive
                                                ? "bg-indigo-600 text-white shadow-sm"
                                                : "bg-indigo-600/90 text-white hover:bg-indigo-600 shadow-xs"
                                        }`
                                    }
                                >
                                    Register
                                </NavLink>
                            </li>
                        </ul>
                    )}
                </nav>
            </div>
        </header>
    );
}

export default Navbar;
