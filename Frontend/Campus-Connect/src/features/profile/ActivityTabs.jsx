import { useState } from "react";
import { Link } from "react-router-dom";
import {
    BookOpen,
    ExternalLink,
    Flame,
    Heart,
    HelpCircle,
    MessageSquare,
} from "lucide-react";
import { getQuestionDetailRoute } from "../../constants/routes";
import { cn, formatRelativeTime } from "../../lib/utils";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import Pagination from "../../components/common/Pagination";
import Spinner from "../../components/common/Spinner";
import SolvedBadge from "../questions/SolvedBadge";
import { useUserActivityTab } from "./useProfile";

const TABS = [
    { key: "questions", label: "Questions", icon: HelpCircle },
    { key: "answers", label: "Answers", icon: MessageSquare },
    { key: "documents", label: "Documents", icon: BookOpen },
    { key: "posts", label: "Posts", icon: Flame },
];

function ActivityTabs({ userId, stats = {} }) {
    const [activeTab, setActiveTab] = useState("questions");
    const [pages, setPages] = useState({
        questions: 1,
        answers: 1,
        documents: 1,
        posts: 1,
    });

    const questionsQuery = useUserActivityTab(
        userId,
        "questions",
        pages.questions,
        10,
        activeTab === "questions"
    );
    const answersQuery = useUserActivityTab(
        userId,
        "answers",
        pages.answers,
        10,
        activeTab === "answers"
    );
    const documentsQuery = useUserActivityTab(
        userId,
        "documents",
        pages.documents,
        10,
        activeTab === "documents"
    );
    const postsQuery = useUserActivityTab(
        userId,
        "posts",
        pages.posts,
        10,
        activeTab === "posts"
    );

    const queryByTab = {
        questions: questionsQuery,
        answers: answersQuery,
        documents: documentsQuery,
        posts: postsQuery,
    };

    const countsByTab = {
        questions: stats.totalQuestions ?? questionsQuery.data?.total ?? 0,
        answers: stats.totalAnswers ?? answersQuery.data?.total ?? 0,
        documents: stats.totalDocuments ?? documentsQuery.data?.total ?? 0,
        posts: stats.totalPosts ?? postsQuery.data?.total ?? 0,
    };

    const activeQuery = queryByTab[activeTab];
    const items = activeQuery.data?.data || [];
    const currentPage = activeQuery.data?.currentPage || pages[activeTab];
    const totalPages = activeQuery.data?.totalPages || 1;

    const handlePageChange = (nextPage) => {
        setPages((prev) => ({ ...prev, [activeTab]: nextPage }));
    };

    return (
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Tab Bar */}
            <div className="flex items-center gap-1 border-b border-slate-200 px-4 pt-3 bg-slate-50/60">
                {TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={cn(
                                "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer",
                                isActive
                                    ? "border-indigo-600 text-indigo-700 bg-white rounded-t-lg"
                                    : "border-transparent text-slate-600 hover:text-slate-900"
                            )}
                        >
                            <Icon className="h-4 w-4" />
                            <span>{tab.label}</span>
                            <span
                                className={cn(
                                    "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                                    isActive
                                        ? "bg-indigo-50 text-indigo-700"
                                        : "bg-slate-200/70 text-slate-600"
                                )}
                            >
                                {countsByTab[tab.key]}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Active Tab Content */}
            <div className="p-5">
                {activeQuery.isLoading ? (
                    <Spinner label={`Loading ${activeTab}...`} />
                ) : activeQuery.isError ? (
                    <ErrorMessage
                        message={
                            activeQuery.error?.message ||
                            `Failed to load ${activeTab}.`
                        }
                    />
                ) : items.length === 0 ? (
                    <EmptyState
                        title={`No ${activeTab} yet`}
                        description={`This user hasn't posted any ${activeTab} yet.`}
                    />
                ) : (
                    <div className="space-y-4">
                        <div className="divide-y divide-slate-200">
                            {activeTab === "questions" &&
                                items.map((q) => (
                                    <div key={q._id} className="py-4 first:pt-0 last:pb-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="space-y-1.5 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Badge>{q.branch}</Badge>
                                                    <Badge variant="slate">{q.topic}</Badge>
                                                    <SolvedBadge status={q.status} />
                                                </div>
                                                <Link
                                                    to={getQuestionDetailRoute(q._id)}
                                                    className="block text-base font-semibold text-indigo-700 hover:text-indigo-500"
                                                >
                                                    {q.title}
                                                </Link>
                                                <p className="text-xs text-slate-500">
                                                    Asked {formatRelativeTime(q.createdAt)} ·{" "}
                                                    {q.upvotes?.length || 0} upvotes
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                            {activeTab === "answers" &&
                                items.map((ans) => (
                                    <div key={ans._id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                                        <p className="text-sm text-slate-800 whitespace-pre-line line-clamp-3">
                                            {ans.text}
                                        </p>
                                        <div className="flex items-center justify-between text-xs text-slate-500">
                                            <span>
                                                Answered {formatRelativeTime(ans.createdAt)} ·{" "}
                                                {ans.upvotes?.length || 0} upvotes
                                            </span>
                                            {ans.question && (
                                                <Link
                                                    to={getQuestionDetailRoute(ans.question)}
                                                    className="font-medium text-indigo-600 hover:text-indigo-500"
                                                >
                                                    View question
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                ))}

                            {activeTab === "documents" &&
                                items.map((doc) => (
                                    <div
                                        key={doc._id}
                                        className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                                    >
                                        <div className="space-y-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="text-sm font-semibold text-slate-900 truncate">
                                                    {doc.title}
                                                </p>
                                                <Badge>{doc.branch}</Badge>
                                                <Badge variant="slate">{doc.courseCode}</Badge>
                                            </div>
                                            <p className="text-xs text-slate-500">
                                                Uploaded {formatRelativeTime(doc.createdAt)}
                                            </p>
                                        </div>

                                        <a
                                            href={doc.fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 shrink-0"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" />
                                            <span>Open</span>
                                        </a>
                                    </div>
                                ))}

                            {activeTab === "posts" &&
                                items.map((post) => (
                                    <div key={post._id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                                        <p className="text-sm text-slate-800 whitespace-pre-line">
                                            {post.text}
                                        </p>
                                        <div className="flex items-center gap-3 text-xs text-slate-500">
                                            <span>{formatRelativeTime(post.createdAt)}</span>
                                            <span className="inline-flex items-center gap-1">
                                                <Heart className="h-3.5 w-3.5 text-rose-500" />
                                                <span>{post.likes?.length || 0}</span>
                                            </span>
                                        </div>
                                    </div>
                                ))}
                        </div>

                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={handlePageChange}
                        />
                    </div>
                )}
            </div>
        </section>
    );
}

export default ActivityTabs;
