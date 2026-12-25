import { useState } from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import {
    BookOpen,
    CheckCircle2,
    Clock,
    Flame,
    GraduationCap,
    Home,
    MessageSquare,
    PanelLeftClose,
    PlusCircle,
    Settings,
    User,
} from "lucide-react";
import { ROUTES, getProfileRoute } from "../../constants/routes";
import useAuth from "../../hooks/useAuth";
import { cn } from "../../lib/utils";

const MAIN_NAV_ITEMS = [
    { name: "Home", to: ROUTES.HOME, icon: Home, end: true },
    { name: "Q&A Forum", to: ROUTES.QUESTIONS, icon: MessageSquare, end: true },
    { name: "Ask Question", to: ROUTES.ASK_QUESTION, icon: PlusCircle, end: true },
    { name: "Resources", to: ROUTES.DOCUMENTS, icon: BookOpen, end: true },
    { name: "Campus Buzz", to: ROUTES.CAMPUS_BUZZ, icon: Flame, end: true },
];

const STATUS_FILTERS = [
    { label: "Unsolved", value: "Unsolved", icon: Clock },
    { label: "Solved", value: "Solved", icon: CheckCircle2 },
];

function Sidebar() {
    const { user } = useAuth();
    const [isExpanded, setIsExpanded] = useState(() => {
        try {
            const saved = localStorage.getItem("cc_sidebar_expanded");
            return saved === null ? true : saved === "true";
        } catch {
            return true;
        }
    });
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const activeStatus =
        location.pathname === ROUTES.QUESTIONS ? searchParams.get("status") || "" : "";

    const navItems = [
        ...MAIN_NAV_ITEMS,
        ...(user?._id
            ? [{ name: "Profile", to: getProfileRoute(user._id), icon: User, end: true, shortLabel: "Profile" }]
            : []),
        { name: "Settings", to: ROUTES.SETTINGS, icon: Settings, end: true, shortLabel: "Settings" },
    ];

    const toggleSidebar = () => {
        setIsExpanded((prev) => {
            const next = !prev;
            try {
                localStorage.setItem("cc_sidebar_expanded", String(next));
            } catch {
                // Ignore storage errors
            }
            return next;
        });
    };

    return (
        <aside
            className={cn(
                "sticky top-0 h-screen shrink-0 border-r border-slate-200 bg-white flex flex-col transition-all duration-200 select-none",
                isExpanded ? "w-60" : "w-20"
            )}
        >
            {/* Brand + Expand/Collapse Toggle */}
            <div
                className={cn(
                    "flex h-16 items-center border-b border-slate-200 px-3",
                    isExpanded ? "justify-between" : "justify-center"
                )}
            >
                {isExpanded ? (
                    <>
                        <Link
                            to={ROUTES.HOME}
                            className="inline-flex items-center gap-2.5 pl-1"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
                                <GraduationCap className="h-4 w-4" />
                            </span>
                            <span className="text-base font-bold tracking-tight text-slate-900">
                                Campus<span className="text-indigo-600">Connect</span>
                            </span>
                        </Link>

                        <button
                            type="button"
                            onClick={toggleSidebar}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                            title="Collapse sidebar"
                            aria-label="Collapse sidebar"
                        >
                            <PanelLeftClose className="h-4 w-4" />
                        </button>
                    </>
                ) : (
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
                        title="Expand sidebar"
                        aria-label="Expand sidebar"
                    >
                        <GraduationCap className="h-5 w-5" />
                    </button>
                )}
            </div>

            {/* Navigation + Detailed Sections */}
            <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-6">
                <nav className="space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                title={!isExpanded ? item.name : undefined}
                                className={({ isActive }) => {
                                    const isExactForum =
                                        item.to === ROUTES.QUESTIONS &&
                                        isActive &&
                                        !activeStatus;
                                    const highlighted =
                                        item.to === ROUTES.QUESTIONS ? isExactForum : isActive;

                                    return cn(
                                        "flex rounded-xl transition-colors duration-150",
                                        isExpanded
                                            ? "items-center gap-3 px-3 py-2.5 text-sm font-medium"
                                            : "flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-[11px] font-medium",
                                        highlighted
                                            ? "bg-indigo-50 text-indigo-700 font-semibold"
                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    );
                                }}
                            >
                                <Icon className="h-5 w-5 shrink-0" />
                                <span className={cn(!isExpanded && "text-center leading-tight")}>
                                    {item.to === ROUTES.ASK_QUESTION && !isExpanded
                                        ? "Ask"
                                        : item.to === ROUTES.QUESTIONS && !isExpanded
                                          ? "Q&A"
                                          : item.to === ROUTES.DOCUMENTS && !isExpanded
                                            ? "Docs"
                                            : item.to === ROUTES.CAMPUS_BUZZ && !isExpanded
                                              ? "Buzz"
                                              : item.name}
                                </span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Detailed Sections (only when expanded) */}
                {isExpanded && (
                    <div className="border-t border-slate-200 pt-4 space-y-2">
                        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Question Status
                        </p>
                        <div className="space-y-1">
                            {STATUS_FILTERS.map((status) => {
                                const Icon = status.icon;
                                const isActive = activeStatus === status.value;
                                return (
                                    <Link
                                        key={status.value}
                                        to={`${ROUTES.QUESTIONS}?status=${status.value}`}
                                        className={cn(
                                            "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
                                            isActive
                                                ? "bg-indigo-50 text-indigo-700 font-medium"
                                                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                        )}
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <Icon className="h-4 w-4" />
                                            <span>{status.label}</span>
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
}

export default Sidebar;