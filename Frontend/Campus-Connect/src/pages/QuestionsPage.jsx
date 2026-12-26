import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { ROUTES } from "../constants/routes";
import useDebounce from "../hooks/useDebounce";
import Button from "../components/ui/Button";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Pagination from "../components/common/Pagination";
import Spinner from "../components/common/Spinner";
import QuestionCard from "../features/questions/QuestionCard";
import QuestionFilters from "../features/questions/QuestionFilters";
import {
    useQuestions,
    useToggleQuestionUpvote,
} from "../features/questions/useQuestions";

function QuestionsPage() {
    const [searchParams, setSearchParams] = useSearchParams();

    const filters = {
        search: searchParams.get("search") || "",
        branch: searchParams.get("branch") || "",
        topic: searchParams.get("topic") || "",
        status: searchParams.get("status") || "",
    };
    const page = Math.max(1, Number(searchParams.get("page")) || 1);

    const debouncedSearch = useDebounce(filters.search, 350);
    const debouncedTopic = useDebounce(filters.topic, 350);

    const queryFilters = {
        search: debouncedSearch.trim(),
        branch: filters.branch,
        topic: debouncedTopic.trim(),
        status: filters.status,
        page,
        limit: 10,
    };

    const { data, isLoading, isError, error } = useQuestions(queryFilters);
    const upvoteMutation = useToggleQuestionUpvote();

    const questions = data?.data || [];
    const total = data?.total ?? 0;
    const currentPage = data?.currentPage || page;
    const totalPages = data?.totalPages || 1;

    const handleFilterChange = (field, value) => {
        const nextParams = new URLSearchParams(searchParams);
        if (value) {
            nextParams.set(field, value);
        } else {
            nextParams.delete(field);
        }
        nextParams.delete("page");
        setSearchParams(nextParams, { replace: true });
    };

    const handlePageChange = (nextPage) => {
        const nextParams = new URLSearchParams(searchParams);
        if (nextPage > 1) {
            nextParams.set("page", String(nextPage));
        } else {
            nextParams.delete("page");
        }
        setSearchParams(nextParams);
    };

    const handleResetFilters = () => {
        setSearchParams({}, { replace: true });
    };

    return (
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-8 py-8 space-y-6">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {filters.branch ? `${filters.branch} Questions` : "All Questions"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {total} {total === 1 ? "question" : "questions"}
                        {filters.status ? ` · ${filters.status}` : ""}
                    </p>
                </div>

                <Link to={ROUTES.ASK_QUESTION}>
                    <Button>
                        <Plus className="h-4 w-4" />
                        <span>Ask Question</span>
                    </Button>
                </Link>
            </div>

            <QuestionFilters
                filters={filters}
                onChange={handleFilterChange}
                onReset={handleResetFilters}
            />

            {isLoading ? (
                <Spinner fullScreen label="Loading questions..." />
            ) : isError ? (
                <ErrorMessage
                    message={error?.message || "Could not load questions."}
                />
            ) : questions.length === 0 ? (
                <EmptyState
                    title="No questions found"
                    description="Try clearing your filters or be the first to ask a question on this topic."
                    action={
                        <Link to={ROUTES.ASK_QUESTION}>
                            <Button>
                                <Plus className="h-4 w-4" />
                                <span>Ask a Question</span>
                            </Button>
                        </Link>
                    }
                />
            ) : (
                <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
                    <div className="divide-y divide-slate-200">
                        {questions.map((question) => (
                            <QuestionCard
                                key={question._id}
                                question={question}
                                onToggleUpvote={(id) => upvoteMutation.mutate(id)}
                            />
                        ))}
                    </div>

                    {totalPages > 1 && (
                        <div className="px-6 pb-5 bg-slate-50/50">
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default QuestionsPage;