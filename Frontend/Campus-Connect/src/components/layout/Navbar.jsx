import { Link, NavLink, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut } from "lucide-react";
import { ROUTES, getProfileRoute } from "../../constants/routes";
import useAuth from "../../hooks/useAuth";
import { useLogoutMutation } from "../../features/auth/useAuthMutations";
import Avatar from "../ui/Avatar";
import Badge from "../ui/Badge";
import Button from "../ui/Button";

function Navbar() {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const logoutMutation = useLogoutMutation();

    const handleLogout = async () => {
        await logoutMutation.mutateAsync();
        navigate(ROUTES.LOGIN, { replace: true });
    };

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto w-full max-w-7xl px-6 lg:px-8">
                <nav
                    className={`flex h-16 items-center gap-6 ${
                        isAuthenticated ? "justify-end" : "justify-between"
                    }`}
                >
                    {!isAuthenticated && (
                        <Link
                            to={ROUTES.HOME}
                            className="inline-flex items-center gap-2.5 shrink-0 select-none"
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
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
                                className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-slate-100 transition-colors"
                            >
                                <Avatar
                                    src={user.avatarImage}
                                    name={user.fullName}
                                    size="sm"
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
                                bgColor="bg-slate-100 hover:bg-red-50"
                                textColor="text-slate-700 hover:text-red-600"
                                className="px-3 py-2 border border-slate-200 hover:border-red-200"
                            >
                                <LogOut className="h-4 w-4" />
                                <span>
                                    {logoutMutation.isPending ? "Logging out..." : "Logout"}
                                </span>
                            </Button>
                        </div>
                    ) : (
                        <ul className="flex items-center gap-1">
                            <li>
                                <NavLink
                                    to={ROUTES.LOGIN}
                                    className={({ isActive }) =>
                                        `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                                            isActive
                                                ? "bg-indigo-50 text-indigo-700"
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
                                        `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                                            isActive
                                                ? "bg-indigo-50 text-indigo-700"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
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