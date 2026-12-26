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
    { name: "Home", short: "Home", to: ROUTES.HOME, icon: Home, end: true },
    { name: "Q&A Forum", short: "Q&A", to: ROUTES.QUESTIONS, icon: MessageSquare, end: true },
    { name: "Ask Question", short: "Ask", to: ROUTES.ASK_QUESTION, icon: PlusCircle, end: true },
    { name: "Resources", short: "Docs", to: ROUTES.DOCUMENTS, icon: BookOpen, end: true },
    { name: "Campus Buzz", short: "Buzz", to: ROUTES.CAMPUS_BUZZ, icon: Flame, end: true },
];

const STATUS_FILTERS = [
    { label: "Unsolved", value: "Unsolved", icon: Clock, dotClass: "bg-amber-500" },
    { label: "Solved", value: "Solved", icon: CheckCircle2, dotClass: "bg-emerald-500" },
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

    const accountItems = [
        ...(user?._id
            ? [{ name: "Profile", short: "Profile", to: getProfileRoute(user._id), icon: User, end: true }]
            : []),
        { name: "Settings", short: "Settings", to: ROUTES.SETTINGS, icon: Settings, end: true },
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

    const renderNavItem = (item) => {
        const Icon = item.icon;
        return (
            <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={!isExpanded ? item.name : undefined}
                className={({ isActive }) => {
                    const isExactForum =
                        item.to === ROUTES.QUESTIONS && isActive && !activeStatus;
                    const highlighted =
                        item.to === ROUTES.QUESTIONS ? isExactForum : isActive;

                    return cn(
                        "group relative flex rounded-xl transition-all duration-150",
                        isExpanded
                            ? "items-center gap-3 px-3 py-2.5 text-sm font-medium"
                            : "flex-col items-center justify-center gap-1 px-1.5 py-2.5 text-[11px] font-medium",
                        highlighted
                            ? "bg-indigo-50/90 text-indigo-700 font-semibold shadow-2xs ring-1 ring-inset ring-indigo-100"
                            : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    );
                }}
            >
                {({ isActive }) => {
                    const isExactForum =
                        item.to === ROUTES.QUESTIONS && isActive && !activeStatus;
                    const highlighted =
                        item.to === ROUTES.QUESTIONS ? isExactForum : isActive;

                    return (
                        <>
                            {isExpanded && highlighted && (
                                <span
                                    aria-hidden="true"
                                    className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-indigo-600"
                                />
                            )}
                            <Icon
                                className={cn(
                                    "h-[18px] w-[18px] shrink-0 transition-colors",
                                    highlighted
                                        ? "text-indigo-600"
                                        : "text-slate-400 group-hover:text-slate-700"
                                )}
                            />
                            <span className={cn(!isExpanded && "text-center leading-tight")}>
                                {isExpanded ? item.name : item.short}
                            </span>
                        </>
                    );
                }}
            </NavLink>
        );
    };

    return (
        <aside
            className={cn(
                "sticky top-0 h-screen shrink-0 border-r border-slate-200/80 bg-white flex flex-col transition-all duration-200 select-none z-20",
                isExpanded ? "w-64" : "w-20"
            )}
        >
            {/* Brand Header + Collapse Toggle */}
            <div
                className={cn(
                    "flex h-16 items-center border-b border-slate-200/70 px-3.5",
                    isExpanded ? "justify-between" : "justify-center"
                )}
            >
                {isExpanded ? (
                    <>
                        <Link
                            to={ROUTES.HOME}
                            className="inline-flex items-center gap-2.5 pl-1"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
                                <GraduationCap className="h-4 w-4" />
                            </span>
                            <span className="text-[15px] font-bold tracking-tight text-slate-900">
                                Campus<span className="text-indigo-600">Connect</span>
                            </span>
                        </Link>

                        <button
                            type="button"
                            onClick={toggleSidebar}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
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
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                        title="Expand sidebar"
                        aria-label="Expand sidebar"
                    >
                        <GraduationCap className="h-5 w-5" />
                    </button>
                )}
            </div>

            {/* Navigation Groups */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
                <div className="space-y-1">
                    {isExpanded && (
                        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Explore
                        </p>
                    )}
                    <nav className="space-y-1">{MAIN_NAV_ITEMS.map(renderNavItem)}</nav>
                </div>

                {isExpanded && (
                    <div className="border-t border-slate-100 pt-4 space-y-1.5">
                        <p className="px-3 pb-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Question Status
                        </p>
                        {STATUS_FILTERS.map((status) => {
                            const Icon = status.icon;
                            const isActive = activeStatus === status.value;
                            return (
                                <Link
                                    key={status.value}
                                    to={`${ROUTES.QUESTIONS}?status=${status.value}`}
                                    className={cn(
                                        "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors",
                                        isActive
                                            ? "bg-indigo-50/90 text-indigo-700 font-semibold ring-1 ring-inset ring-indigo-100"
                                            : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                                    )}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Icon
                                            className={cn(
                                                "h-4 w-4",
                                                isActive ? "text-indigo-600" : "text-slate-400"
                                            )}
                                        />
                                        <span>{status.label}</span>
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className={cn("h-2 w-2 rounded-full", status.dotClass)}
                                    />
                                </Link>
                            );
                        })}
                    </div>
                )}

                <div className={cn("border-t border-slate-100 pt-4 space-y-1")}>
                    {isExpanded && (
                        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Account
                        </p>
                    )}
                    <nav className="space-y-1">{accountItems.map(renderNavItem)}</nav>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
