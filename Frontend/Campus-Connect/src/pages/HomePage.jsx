import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
    Activity,
    ArrowBigUp,
    ArrowRight,
    BookOpen,
    ExternalLink,
    FileText,
    Flame,
    Heart,
    HelpCircle,
    MessageSquare,
    PlusCircle,
    Settings,
    Upload,
    Users,
} from "lucide-react";
import { getAllPosts } from "../api/campusbuzz.api";
import { BRANCH_LABELS } from "../constants/branches";
import {
    ROUTES,
    getFollowersRoute,
    getProfileRoute,
    getQuestionDetailRoute,
} from "../constants/routes";
import { formatRelativeTime } from "../lib/utils";
import useAuth from "../hooks/useAuth";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Skeleton from "../components/common/Skeleton";
import SolvedBadge from "../features/questions/SolvedBadge";
import { useQuestions } from "../features/questions/useQuestions";
import { useDocuments } from "../features/documents/useDocuments";
import { useUserProfile } from "../features/profile/useProfile";

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
}

function HomePage() {
    const { user } = useAuth();
    const firstName = user?.fullName?.split(" ")[0] || "Student";

    const profileQuery = useUserProfile(user?._id);
    const questionsQuery = useQuestions({ page: 1, limit: 4 });
    const documentsQuery = useDocuments({ page: 1, limit: 3 });
    const buzzQuery = useQuery({
        queryKey: ["campusbuzz", "recent"],
        queryFn: () => getAllPosts({ page: 1, limit: 4 }),
    });

    const stats = profileQuery.data?.stats || {};
    const recentQuestions = questionsQuery.data?.data || [];
    const recentDocuments = documentsQuery.data?.data || [];
    const recentPosts = buzzQuery.data?.data || [];

    const statCards = [
        {
            label: "Questions Asked",
            value: stats.totalQuestions ?? 0,
            icon: HelpCircle,
            iconClass: "bg-indigo-50 text-indigo-600",
            to: user?._id ? getProfileRoute(user._id) : ROUTES.QUESTIONS,
        },
        {
            label: "Answers Posted",
            value: stats.totalAnswers ?? 0,
            icon: MessageSquare,
            iconClass: "bg-emerald-50 text-emerald-600",
            to: user?._id ? getProfileRoute(user._id) : ROUTES.QUESTIONS,
        },
        {
            label: "Resources Shared",
            value: stats.totalDocuments ?? 0,
            icon: BookOpen,
            iconClass: "bg-amber-50 text-amber-600",
            to: ROUTES.DOCUMENTS,
        },
        {
            label: "Followers",
            value: stats.totalFollowers ?? 0,
            sublabel: `${stats.totalFollowing ?? 0} following`,
            icon: Users,
            iconClass: "bg-sky-50 text-sky-600",
            to: user?._id ? getFollowersRoute(user._id) : ROUTES.HOME,
        },
    ];

    const quickActions = [
        {
            label: "Ask Question",
            desc: "Get help from peers",
            to: ROUTES.ASK_QUESTION,
            icon: PlusCircle,
            tone: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
        },
        {
            label: "Resources",
            desc: "Notes & PYQs",
            to: ROUTES.DOCUMENTS,
            icon: Upload,
            tone: "bg-amber-50 text-amber-600 group-hover:bg-amber-500 group-hover:text-white",
        },
        {
            label: "Campus Buzz",
            desc: "Share an update",
            to: ROUTES.CAMPUS_BUZZ,
            icon: Flame,
            tone: "bg-rose-50 text-rose-600 group-hover:bg-rose-500 group-hover:text-white",
        },
        {
            label: "Settings",
            desc: "Profile & security",
            to: ROUTES.SETTINGS,
            icon: Settings,
            tone: "bg-slate-100 text-slate-600 group-hover:bg-slate-800 group-hover:text-white",
        },
    ];

    return (
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 py-8 space-y-6">
            {/* Hero Welcome Banner */}
            <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-r from-indigo-50/90 via-white to-sky-50/60 p-7 shadow-xs">
                <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-5 min-w-0">
                        <Avatar
                            src={user?.avatarImage}
                            name={user?.fullName}
                            size="lg"
                            className="h-18 w-18 rounded-2xl ring-4 ring-white shadow-sm"
                        />
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                                {getGreeting()}
                            </p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2.5">
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 truncate">
                                    Welcome back, {firstName}
                                </h1>
                                {user?.branch && <Badge>{user.branch}</Badge>}
                            </div>
                            <p className="mt-1 text-sm text-slate-500 truncate">
                                @{user?.username} · {user?.email}
                                {user?.branch && BRANCH_LABELS[user.branch]
                                    ? ` · ${BRANCH_LABELS[user.branch]}`
                                    : ""}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <Link to={ROUTES.ASK_QUESTION}>
                            <Button
                                bgColor="bg-white hover:bg-slate-50"
                                textColor="text-slate-700"
                                className="border border-slate-200 shadow-2xs"
                            >
                                <PlusCircle className="h-4 w-4 text-indigo-600" />
                                <span>Ask Question</span>
                            </Button>
                        </Link>

                        {user?._id && (
                            <Link to={getProfileRoute(user._id)}>
                                <Button>
                                    <Activity className="h-4 w-4" />
                                    <span>User Activity</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* Personal Stats Strip */}
            <section className="grid grid-cols-4 gap-4">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    return (
                        <Link
                            key={card.label}
                            to={card.to}
                            className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:border-indigo-200 hover:shadow-sm transition-all"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-medium text-slate-500">
                                        {card.label}
                                    </p>
                                    {profileQuery.isLoading ? (
                                        <Skeleton className="mt-2 h-7 w-12" />
                                    ) : (
                                        <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                                            {card.value}
                                        </p>
                                    )}
                                    {card.sublabel && (
                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                            {card.sublabel}
                                        </p>
                                    )}
                                </div>
                                <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${card.iconClass}`}
                                >
                                    <Icon className="h-5 w-5" />
                                </span>
                            </div>
                        </Link>
                    );
                })}
            </section>

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-12 gap-6 items-start">
                {/* Left Column: Recent Q&A + Recent Resources */}
                <div className="col-span-7 space-y-6">
                    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                    <MessageSquare className="h-4 w-4" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Recent Q&amp;A Discussions
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Latest questions from across branches
                                    </p>
                                </div>
                            </div>
                            <Link
                                to={ROUTES.QUESTIONS}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                            >
                                <span>View all</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {questionsQuery.isLoading ? (
                                <div className="p-6 space-y-4">
                                    {[1, 2, 3].map((item) => (
                                        <div key={item} className="space-y-2">
                                            <Skeleton className="h-4 w-3/4" />
                                            <Skeleton className="h-3 w-1/2" />
                                        </div>
                                    ))}
                                </div>
                            ) : recentQuestions.length === 0 ? (
                                <div className="p-8 text-center">
                                    <p className="text-sm font-medium text-slate-700">
                                        No questions posted yet
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Start a discussion by asking the first question.
                                    </p>
                                    <Link to={ROUTES.ASK_QUESTION} className="inline-block mt-4">
                                        <Button className="px-3.5 py-2 text-xs">
                                            Ask Question
                                        </Button>
                                    </Link>
                                </div>
                            ) : (
                                recentQuestions.map((q) => (
                                    <Link
                                        key={q._id}
                                        to={getQuestionDetailRoute(q._id)}
                                        className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-slate-50/80 transition-colors"
                                    >
                                        <div className="min-w-0 space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <Badge>{q.branch}</Badge>
                                                <Badge variant="slate">{q.topic}</Badge>
                                                <SolvedBadge status={q.status} />
                                            </div>
                                            <h3 className="text-sm font-semibold text-slate-900 hover:text-indigo-700 line-clamp-1">
                                                {q.title}
                                            </h3>
                                            <p className="text-xs text-slate-500">
                                                {q.askedBy?.fullName || "Student"} ·{" "}
                                                {formatRelativeTime(q.createdAt)}
                                            </p>
                                        </div>

                                        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 shrink-0 tabular-nums">
                                            <ArrowBigUp className="h-3.5 w-3.5 text-slate-500" />
                                            <span>{q.upvotes?.length || 0}</span>
                                        </span>
                                    </Link>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                                    <BookOpen className="h-4 w-4" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Latest Study Resources
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Recently uploaded notes and course files
                                    </p>
                                </div>
                            </div>
                            <Link
                                to={ROUTES.DOCUMENTS}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                            >
                                <span>Browse all</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {documentsQuery.isLoading ? (
                                <div className="p-6 space-y-3">
                                    {[1, 2].map((item) => (
                                        <Skeleton key={item} className="h-12 w-full" />
                                    ))}
                                </div>
                            ) : recentDocuments.length === 0 ? (
                                <div className="p-8 text-center">
                                    <p className="text-sm font-medium text-slate-700">
                                        No resources shared yet
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Upload your notes or past papers to help classmates.
                                    </p>
                                </div>
                            ) : (
                                recentDocuments.map((doc) => (
                                    <div
                                        key={doc._id}
                                        className="flex items-center justify-between gap-4 px-6 py-3.5 hover:bg-slate-50/80 transition-colors"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                                <FileText className="h-4 w-4" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-slate-900 truncate">
                                                    {doc.title}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {doc.branch} · {doc.courseCode} ·{" "}
                                                    {formatRelativeTime(doc.createdAt)}
                                                </p>
                                            </div>
                                        </div>

                                        <a
                                            href={doc.fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 shrink-0 transition-colors"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            <span>Open</span>
                                        </a>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>

                {/* Right Column: Quick Actions + Recent Campus Buzz */}
                <div className="col-span-5 space-y-6">
                    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4">
                        <h2 className="text-sm font-semibold text-slate-900">
                            Quick Actions
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                            {quickActions.map((action) => {
                                const Icon = action.icon;
                                return (
                                    <Link
                                        key={action.label}
                                        to={action.to}
                                        className="group rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 hover:border-indigo-200 hover:bg-white hover:shadow-xs transition-all"
                                    >
                                        <span
                                            className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${action.tone}`}
                                        >
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <p className="text-sm font-semibold text-slate-900">
                                            {action.label}
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            {action.desc}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
                                    <Flame className="h-4 w-4" />
                                </span>
                                <div>
                                    <h2 className="text-sm font-semibold text-slate-900">
                                        Campus Buzz
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Latest campus updates
                                    </p>
                                </div>
                            </div>
                            <Link
                                to={ROUTES.CAMPUS_BUZZ}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                            >
                                <span>Open feed</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {buzzQuery.isLoading ? (
                                <div className="p-5 space-y-4">
                                    {[1, 2, 3].map((item) => (
                                        <Skeleton key={item} className="h-14 w-full" />
                                    ))}
                                </div>
                            ) : recentPosts.length === 0 ? (
                                <div className="p-8 text-center">
                                    <p className="text-sm font-medium text-slate-700">
                                        Nothing buzzing yet
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Share a quick update with everyone on campus.
                                    </p>
                                </div>
                            ) : (
                                recentPosts.map((post) => {
                                    const author = post.postedBy;
                                    return (
                                        <div
                                            key={post._id}
                                            className="px-5 py-4 space-y-2 hover:bg-slate-50/70 transition-colors"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <Link
                                                    to={
                                                        author?._id
                                                            ? getProfileRoute(author._id)
                                                            : ROUTES.CAMPUS_BUZZ
                                                    }
                                                    className="inline-flex items-center gap-2 min-w-0 group"
                                                >
                                                    <Avatar
                                                        src={author?.avatarImage}
                                                        name={author?.fullName}
                                                        size="sm"
                                                        className="h-6 w-6 text-[10px]"
                                                    />
                                                    <span className="text-xs font-semibold text-slate-800 group-hover:underline truncate">
                                                        {author?.fullName || "Student"}
                                                    </span>
                                                </Link>
                                                <span className="text-[11px] text-slate-400 shrink-0">
                                                    {formatRelativeTime(post.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-xs leading-relaxed text-slate-600 line-clamp-2 whitespace-pre-line">
                                                {post.text}
                                            </p>
                                            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                                                <Heart className="h-3 w-3 text-rose-400" />
                                                <span>{post.likes?.length || 0}</span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default HomePage;
