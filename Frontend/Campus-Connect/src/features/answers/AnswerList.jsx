import { useState } from "react";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import Pagination from "../../components/common/Pagination";
import Spinner from "../../components/common/Spinner";
import AnswerItem from "./AnswerItem";
import {
    useAnswers,
    useDeleteAnswer,
    useToggleAnswerUpvote,
    useUpdateAnswer,
} from "./useAnswers";

function AnswerList({ questionId }) {
    const [page, setPage] = useState(1);

    const { data, isLoading, isError, error } = useAnswers(questionId, page);
    const updateMutation = useUpdateAnswer(questionId);
    const deleteMutation = useDeleteAnswer(questionId);
    const upvoteMutation = useToggleAnswerUpvote(questionId);

    const answers = data?.data || [];
    const total = data?.total ?? 0;
    const currentPage = data?.currentPage || page;
    const totalPages = data?.totalPages || 1;

    const handleUpdate = async (answerId, payload) => {
        await updateMutation.mutateAsync({ answerId, data: payload });
    };

    const handleDelete = async (answerId) => {
        await deleteMutation.mutateAsync(answerId);
    };

    if (isLoading) {
        return <Spinner label="Loading answers..." />;
    }

    if (isError) {
        return (
            <ErrorMessage
                message={error?.message || "Failed to load answers."}
            />
        );
    }

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-900">
                    Answers ({total})
                </h2>
            </div>

            {answers.length === 0 ? (
                <EmptyState
                    title="No answers yet"
                    description="Be the first one to share an explanation or solution."
                />
            ) : (
                <div className="space-y-4">
                    {answers.map((answer) => (
                        <AnswerItem
                            key={answer._id}
                            answer={answer}
                            onUpdate={handleUpdate}
                            onDelete={handleDelete}
                            onToggleUpvote={(answerId) => upvoteMutation.mutate(answerId)}
                            isUpdating={
                                updateMutation.isPending &&
                                updateMutation.variables?.answerId === answer._id
                            }
                            isDeleting={
                                deleteMutation.isPending &&
                                deleteMutation.variables === answer._id
                            }
                            updateError={
                                updateMutation.variables?.answerId === answer._id
                                    ? updateMutation.error?.message || ""
                                    : ""
                            }
                        />
                    ))}

                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setPage}
                    />
                </div>
            )}
        </section>
    );
}

export default AnswerList;