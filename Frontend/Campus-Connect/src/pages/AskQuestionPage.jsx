import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ROUTES, getQuestionDetailRoute } from "../constants/routes";
import useAuth from "../hooks/useAuth";
import ErrorMessage from "../components/common/ErrorMessage";
import Spinner from "../components/common/Spinner";
import QuestionForm from "../features/questions/QuestionForm";
import {
    useCreateQuestion,
    useQuestion,
    useUpdateQuestion,
} from "../features/questions/useQuestions";

function AskQuestionPage() {
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const navigate = useNavigate();
    const { user } = useAuth();

    const {
        data: question,
        isLoading: isLoadingQuestion,
        isError: isQuestionError,
        error: questionError,
    } = useQuestion(id);

    const createMutation = useCreateQuestion();
    const updateMutation = useUpdateQuestion();

    const handleSubmit = async (formValues) => {
        if (isEditMode) {
            await updateMutation.mutateAsync({ id, data: formValues });
            navigate(getQuestionDetailRoute(id), { replace: true });
            return;
        }

        const created = await createMutation.mutateAsync(formValues);
        if (created?._id) {
            navigate(getQuestionDetailRoute(created._id), { replace: true });
        } else {
            navigate(ROUTES.QUESTIONS, { replace: true });
        }
    };

    const handleCancel = () => {
        if (isEditMode) {
            navigate(getQuestionDetailRoute(id));
        } else {
            navigate(ROUTES.QUESTIONS);
        }
    };

    if (isEditMode && isLoadingQuestion) {
        return <Spinner fullScreen label="Loading question..." />;
    }

    if (isEditMode && isQuestionError) {
        return (
            <div className="mx-auto w-full max-w-3xl px-6 py-10 space-y-4">
                <ErrorMessage
                    message={questionError?.message || "Failed to load question."}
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

    const isOwner = Boolean(
        !isEditMode ||
            (user?._id &&
                question?.askedBy?._id &&
                String(question.askedBy._id) === String(user._id))
    );

    if (isEditMode && !isOwner) {
        return (
            <div className="mx-auto w-full max-w-3xl px-6 py-10 space-y-4">
                <ErrorMessage message="You do not have permission to edit this question." />
                <Link
                    to={getQuestionDetailRoute(id)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to question</span>
                </Link>
            </div>
        );
    }

    const activeMutation = isEditMode ? updateMutation : createMutation;

    return (
        <div className="mx-auto w-full max-w-3xl px-6 py-10 space-y-6">
            <Link
                to={isEditMode ? getQuestionDetailRoute(id) : ROUTES.QUESTIONS}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>{isEditMode ? "Back to question" : "Back to Q&A Forum"}</span>
            </Link>

            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {isEditMode ? "Edit Question" : "Ask a Question"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {isEditMode
                            ? "Update all question details below."
                            : "Provide clear context so peers from your branch can help faster."}
                    </p>
                </div>

                <QuestionForm
                    key={isEditMode ? question?._id : "create"}
                    initialValues={isEditMode ? question : null}
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    isSubmitting={activeMutation.isPending}
                    apiError={activeMutation.error?.message || ""}
                    submitLabel={isEditMode ? "Update Question" : "Post Question"}
                />
            </div>
        </div>
    );
}

export default AskQuestionPage;