import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    createAnswer,
    deleteAnswer,
    getAnswersForQuestion,
    toggleAnswerUpvote,
    updateAnswer,
} from "../../api/answers.api";
import { queryKeys } from "../../constants/queryKeys";
import useAuth from "../../hooks/useAuth";

const toggleUpvoteList = (upvotes = [], userId) => {
    if (!userId) return upvotes;
    return upvotes.includes(userId)
        ? upvotes.filter((id) => id !== userId)
        : [...upvotes, userId];
};

export function useAnswers(questionId, page = 1) {
    return useQuery({
        queryKey: queryKeys.answers.list(questionId, page),
        queryFn: () => getAnswersForQuestion(questionId, { page }),
        enabled: Boolean(questionId),
        placeholderData: (prev) => prev,
    });
}

export function useCreateAnswer(questionId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data) => createAnswer(questionId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.answers.all(questionId),
            });
        },
    });
}

export function useUpdateAnswer(questionId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ answerId, data }) => updateAnswer(questionId, answerId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.answers.all(questionId),
            });
        },
    });
}

export function useDeleteAnswer(questionId) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (answerId) => deleteAnswer(questionId, answerId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.answers.all(questionId),
            });
        },
    });
}

export function useToggleAnswerUpvote(questionId) {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const userId = user?._id;

    return useMutation({
        mutationFn: (answerId) => toggleAnswerUpvote(questionId, answerId),
        onMutate: async (answerId) => {
            const answersKey = queryKeys.answers.all(questionId);
            await queryClient.cancelQueries({ queryKey: answersKey });

            const previousPages = queryClient.getQueriesData({
                queryKey: answersKey,
            });

            queryClient.setQueriesData({ queryKey: answersKey }, (old) => {
                if (!old?.data) return old;
                return {
                    ...old,
                    data: old.data.map((answer) =>
                        answer._id === answerId
                            ? {
                                  ...answer,
                                  upvotes: toggleUpvoteList(answer.upvotes, userId),
                              }
                            : answer
                    ),
                };
            });

            return { previousPages };
        },
        onError: (_error, _answerId, context) => {
            if (context?.previousPages) {
                context.previousPages.forEach(([key, data]) => {
                    queryClient.setQueryData(key, data);
                });
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: queryKeys.answers.all(questionId),
            });
        },
    });
}