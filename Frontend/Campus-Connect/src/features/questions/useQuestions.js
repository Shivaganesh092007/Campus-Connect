import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    createQuestion,
    deleteQuestion,
    getAllQuestions,
    getQuestionById,
    markQuestionSolved,
    toggleQuestionUpvote,
    updateQuestion,
} from "../../api/questions.api";
import { queryKeys } from "../../constants/queryKeys";
import useAuth from "../../hooks/useAuth";

const toggleUpvoteList = (upvotes = [], userId) => {
    if (!userId) return upvotes;
    return upvotes.includes(userId)
        ? upvotes.filter((id) => id !== userId)
        : [...upvotes, userId];
};

export function useQuestions(filters = {}) {
    return useQuery({
        queryKey: queryKeys.questions.list(filters),
        queryFn: () => getAllQuestions(filters),
        placeholderData: (prev) => prev,
    });
}

export function useQuestion(id) {
    return useQuery({
        queryKey: queryKeys.questions.detail(id),
        queryFn: () => getQuestionById(id),
        enabled: Boolean(id),
    });
}

export function useCreateQuestion() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createQuestion,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.questions.all });
        },
    });
}

export function useUpdateQuestion() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }) => updateQuestion(id, data),
        onSuccess: (updatedQuestion, { id }) => {
            queryClient.setQueryData(queryKeys.questions.detail(id), updatedQuestion);
            queryClient.invalidateQueries({ queryKey: ["questions", "list"] });
        },
    });
}

export function useDeleteQuestion() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteQuestion,
        onSuccess: (_data, id) => {
            queryClient.removeQueries({ queryKey: queryKeys.questions.detail(id) });
            queryClient.invalidateQueries({ queryKey: ["questions", "list"] });
        },
    });
}

export function useToggleQuestionSolved() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: markQuestionSolved,
        onSuccess: (updatedQuestion, questionId) => {
            queryClient.setQueryData(queryKeys.questions.detail(questionId), (old) =>
                old ? { ...old, status: updatedQuestion.status } : old
            );
            queryClient.invalidateQueries({ queryKey: ["questions", "list"] });
        },
    });
}

export function useToggleQuestionUpvote() {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const userId = user?._id;

    return useMutation({
        mutationFn: toggleQuestionUpvote,
        onMutate: async (questionId) => {
            await queryClient.cancelQueries({ queryKey: queryKeys.questions.all });

            const detailKey = queryKeys.questions.detail(questionId);
            const previousDetail = queryClient.getQueryData(detailKey);
            const previousLists = queryClient.getQueriesData({
                queryKey: ["questions", "list"],
            });

            queryClient.setQueryData(detailKey, (old) => {
                if (!old) return old;
                return {
                    ...old,
                    upvotes: toggleUpvoteList(old.upvotes, userId),
                };
            });

            queryClient.setQueriesData({ queryKey: ["questions", "list"] }, (old) => {
                if (!old?.data) return old;
                return {
                    ...old,
                    data: old.data.map((question) =>
                        question._id === questionId
                            ? {
                                  ...question,
                                  upvotes: toggleUpvoteList(question.upvotes, userId),
                              }
                            : question
                    ),
                };
            });

            return { previousDetail, previousLists };
        },
        onError: (_error, questionId, context) => {
            if (context?.previousDetail !== undefined) {
                queryClient.setQueryData(
                    queryKeys.questions.detail(questionId),
                    context.previousDetail
                );
            }
            if (context?.previousLists) {
                context.previousLists.forEach(([key, data]) => {
                    queryClient.setQueryData(key, data);
                });
            }
        },
        onSettled: (_data, _error, questionId) => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.questions.detail(questionId),
            });
            queryClient.invalidateQueries({ queryKey: ["questions", "list"] });
        },
    });
}