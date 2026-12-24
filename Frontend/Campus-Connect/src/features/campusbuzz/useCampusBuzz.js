import {
    useInfiniteQuery,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import {
    createPost,
    deletePost,
    getAllPosts,
    toggleLike,
    updatePost,
} from "../../api/campusbuzz.api";
import { queryKeys } from "../../constants/queryKeys";
import useAuth from "../../hooks/useAuth";

const toggleLikesList = (likes = [], userId) => {
    if (!userId) return likes;
    return likes.includes(userId)
        ? likes.filter((id) => id !== userId)
        : [...likes, userId];
};

export function useCampusBuzzFeed(limit = 10) {
    return useInfiniteQuery({
        queryKey: queryKeys.campusBuzz.feed,
        queryFn: ({ pageParam = 1 }) => getAllPosts({ page: pageParam, limit }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            if (!lastPage) return undefined;
            return lastPage.currentPage < lastPage.totalPages
                ? lastPage.currentPage + 1
                : undefined;
        },
    });
}

export function useCreatePost() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createPost,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.campusBuzz.all });
        },
    });
}

export function useUpdatePost() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, data }) => updatePost(id, data),
        onSuccess: (updatedPost, { id }) => {
            queryClient.setQueryData(queryKeys.campusBuzz.feed, (old) => {
                if (!old?.pages) return old;
                return {
                    ...old,
                    pages: old.pages.map((page) => ({
                        ...page,
                        data: page.data.map((post) =>
                            post._id === id ? updatedPost : post
                        ),
                    })),
                };
            });
            queryClient.invalidateQueries({ queryKey: queryKeys.campusBuzz.all });
        },
    });
}

export function useDeletePost() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deletePost,
        onSuccess: (_data, id) => {
            queryClient.setQueryData(queryKeys.campusBuzz.feed, (old) => {
                if (!old?.pages) return old;
                return {
                    ...old,
                    pages: old.pages.map((page) => ({
                        ...page,
                        total: Math.max(0, (page.total ?? 1) - 1),
                        data: page.data.filter((post) => post._id !== id),
                    })),
                };
            });
            queryClient.invalidateQueries({ queryKey: queryKeys.campusBuzz.all });
        },
    });
}

export function useToggleLike() {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const userId = user?._id;

    return useMutation({
        mutationFn: toggleLike,
        onMutate: async (postId) => {
            await queryClient.cancelQueries({ queryKey: queryKeys.campusBuzz.feed });

            const previousFeed = queryClient.getQueryData(
                queryKeys.campusBuzz.feed
            );

            queryClient.setQueryData(queryKeys.campusBuzz.feed, (old) => {
                if (!old?.pages) return old;
                return {
                    ...old,
                    pages: old.pages.map((page) => ({
                        ...page,
                        data: page.data.map((post) =>
                            post._id === postId
                                ? {
                                      ...post,
                                      likes: toggleLikesList(post.likes, userId),
                                  }
                                : post
                        ),
                    })),
                };
            });

            return { previousFeed };
        },
        onError: (_error, _postId, context) => {
            if (context?.previousFeed !== undefined) {
                queryClient.setQueryData(
                    queryKeys.campusBuzz.feed,
                    context.previousFeed
                );
            }
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: queryKeys.campusBuzz.feed });
        },
    });
}
