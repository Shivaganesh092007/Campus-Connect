import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CheckCircle2,
    Pencil,
    Plus,
    RotateCcw,
    Trash2,
} from "lucide-react";
import { ROUTES, getEditQuestionRoute, getProfileRoute } from "../constants/routes";
import { formatRelativeTime } from "../lib/utils";
import useAuth from "../hooks/useAuth";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ErrorMessage from "../components/common/ErrorMessage";
import Spinner from "../components/common/Spinner";
import SolvedBadge from "../features/questions/SolvedBadge";
import UpvoteButton from "../features/questions/UpvoteButton";
import {
    useDeleteQuestion,
    useQuestion,
    useToggleQuestionSolved,
    useToggleQuestionUpvote,
} from "../features/questions/useQuestions";
import AnswerForm from "../features/answers/AnswerForm";
import AnswerList from "../features/answers/AnswerList";
import { useCreateAnswer } from "../features/answers/useAnswers";

function QuestionDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const { data: question, isLoading, isError, error } = useQuestion(id);
    const upvoteMutation = useToggleQuestionUpvote();
    const solveMutation = useToggleQuestionSolved();
    const deleteMutation = useDeleteQuestion();
    const createAnswerMutation = useCreateAnswer(id);

    if (isLoading) {
        return <Spinner fullScreen label="Loading question..." />;
    }

    if (isError || !question) {
        return (
            <div className="mx-auto w-full max-w-5xl px-6 py-10 space-y-4">
                <ErrorMessage
                    message={error?.message || "Question could not be found."}
                />
                <Link
                    to={ROUTES.QUESTIONS}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Q&amp;A Forum</span>
                </Link>
            </div>
        );
    }

    const author = question.askedBy;
    const isAsker = Boolean(
        user?._id && author?._id && String(author._id) === String(user._id)
    );
    const isSolved = question.status === "Solved";

    const handleDeleteQuestion = async () => {
        try {
            await deleteMutation.mutateAsync(question._id);
            setDeleteDialogOpen(false);
            navigate(ROUTES.QUESTIONS, { replace: true });
        } catch {
            // Keep dialog open if deletion fails
        }
    };

    const handleCreateAnswer = async (payload) => {
        try {
            await createAnswerMutation.mutateAsync(payload);
            return true;
        } catch {
            return false;
        }
    };

    return (
        <div className="mx-auto w-full max-w-5xl px-6 lg:px-8 py-8 space-y-6">
            <Link
                to={ROUTES.QUESTIONS}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Q&amp;A Forum</span>
            </Link>

            <article className="rounded-xl border border-slate-200 bg-white p-7 shadow-sm space-y-6">
                {/* Stack Overflow Question Header */}
                <div className="border-b border-slate-200 pb-5 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            {question.title}
                        </h1>
                        <Link to={ROUTES.ASK_QUESTION} className="shrink-0">
                            <Button className="px-3.5 py-2">
                                <Plus className="h-4 w-4" />
                                <span>Ask Question</span>
                            </Button>
                        </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span>Asked {formatRelativeTime(question.createdAt)}</span>
                        <span>·</span>
                        <SolvedBadge status={question.status} />
                        <Badge>{question.branch}</Badge>
                        <Badge variant="slate">{question.topic}</Badge>
                    </div>
                </div>

                {/* Stack Overflow Two-Column Body */}
                <div className="flex items-start gap-6">
                    <div className="w-16 shrink-0 flex flex-col items-center gap-3 pt-1">
                        <UpvoteButton
                            upvotes={question.upvotes}
                            onToggle={() => upvoteMutation.mutate(question._id)}
                            className="w-full justify-center py-2"
                        />
                        {isSolved && (
                            <span
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200"
                                title="Marked as Solved"
                            >
                                <CheckCircle2 className="h-5 w-5" />
                            </span>
                        )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-6">
                        <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-800">
                            {question.description}
                        </p>

                        <div className="flex items-end justify-between gap-4 pt-4 border-t border-slate-100">
                            <div className="flex items-center gap-2">
                                {isAsker && (
                                    <>
                                        <Button
                                            onClick={() =>
                                                solveMutation.mutate(question._id)
                                            }
                                            disabled={solveMutation.isPending}
                                            bgColor={
                                                isSolved
                                                    ? "bg-amber-50 hover:bg-amber-100"
                                                    : "bg-emerald-600 hover:bg-emerald-700"
                                            }
                                            textColor={
                                                isSolved ? "text-amber-800" : "text-white"
                                            }
                                            className="px-3 py-1.5 text-xs"
                                        >
                                            {isSolved ? (
                                                <>
                                                    <RotateCcw className="h-3.5 w-3.5" />
                                                    <span>Mark Unsolved</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                    <span>Mark Solved</span>
                                                </>
                                            )}
                                        </Button>

                                        <Link to={getEditQuestionRoute(question._id)}>
                                            <Button
                                                bgColor="bg-slate-100 hover:bg-slate-200"
                                                textColor="text-slate-700"
                                                className="px-3 py-1.5 text-xs"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                <span>Edit</span>
                                            </Button>
                                        </Link>

                                        <Button
                                            onClick={() => setDeleteDialogOpen(true)}
                                            bgColor="bg-red-50 hover:bg-red-100"
                                            textColor="text-red-600"
                                            className="px-3 py-1.5 text-xs"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            <span>Delete</span>
                                        </Button>
                                    </>
                                )}
                            </div>

                            {/* Stack Overflow-style Asker Signature Card */}
                            <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5 min-w-[200px]">
                                <p className="text-[11px] text-slate-500 mb-1.5">
                                    asked {formatRelativeTime(question.createdAt)}
                                </p>
                                <Link
                                    to={author?._id ? getProfileRoute(author._id) : "#"}
                                    className="flex items-center gap-2.5 group"
                                >
                                    <Avatar
                                        src={author?.avatarImage}
                                        name={author?.fullName}
                                        size="sm"
                                    />
                                    <div className="leading-tight">
                                        <p className="text-xs font-semibold text-indigo-800 group-hover:underline">
                                            {author?.fullName || "Student"}
                                        </p>
                                        {author?.username && (
                                            <p className="text-[11px] text-slate-500">
                                                @{author.username}
                                            </p>
                                        )}
                                    </div>
                                </Link>
                            </div>
                        </div>

                        {solveMutation.isError && (
                            <ErrorMessage
                                message={
                                    solveMutation.error?.message ||
                                    "Failed to update solved status."
                                }
                            />
                        )}
                    </div>
                </div>
            </article>

            <AnswerList questionId={question._id} />

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                <h2 className="text-base font-semibold text-slate-900">
                    Your Answer
                </h2>
                <AnswerForm
                    onSubmit={handleCreateAnswer}
                    isSubmitting={createAnswerMutation.isPending}
                    apiError={createAnswerMutation.error?.message || ""}
                />
            </section>

            <ConfirmDialog
                isOpen={deleteDialogOpen}
                title="Delete question?"
                message="This will permanently delete your question and all of its answers."
                isLoading={deleteMutation.isPending}
                onConfirm={handleDeleteQuestion}
                onCancel={() => setDeleteDialogOpen(false)}
            />
        </div>
    );
}

export default QuestionDetailPage;