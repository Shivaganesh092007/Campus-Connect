import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    changePassword,
    checkIsFollowing,
    deleteAccount,
    getFollowers,
    getFollowing,
    getUserActivity,
    getUserProfile,
    toggleFollow,
    updateProfile,
} from "../../api/users.api";
import { queryKeys } from "../../constants/queryKeys";
import useAuth from "../../hooks/useAuth";

const ACTIVITY_PARAM_MAP = {
    questions: { pageKey: "questionsPage", limitKey: "questionsLimit" },
    answers: { pageKey: "answersPage", limitKey: "answersLimit" },
    documents: { pageKey: "documentsPage", limitKey: "documentsLimit" },
    posts: { pageKey: "postsPage", limitKey: "postsLimit" },
};

export function useUserProfile(userId) {
    return useQuery({
        queryKey: queryKeys.users.profile(userId),
        queryFn: () => getUserProfile(userId),
        enabled: Boolean(userId),
    });
}

export function useUserActivityTab(
    userId,
    tab,
    page = 1,
    limit = 10,
    enabled = true
) {
    const mapping = ACTIVITY_PARAM_MAP[tab] || ACTIVITY_PARAM_MAP.questions;
    const params = {
        [mapping.pageKey]: page,
        [mapping.limitKey]: limit,
    };

    return useQuery({
        queryKey: queryKeys.users.activity(userId, tab, page),
        queryFn: () => getUserActivity(userId, params),
        select: (data) =>
            data?.[tab] || {
                count: 0,
                total: 0,
                currentPage: page,
                totalPages: 1,
                data: [],
            },
        enabled: Boolean(userId) && enabled,
        placeholderData: (prev) => prev,
    });
}

export function useFollowers(userId, followsPage = 1, followsLimit = 10) {
    return useQuery({
        queryKey: queryKeys.users.followers(userId, followsPage, followsLimit),
        queryFn: () => getFollowers(userId, { followsPage, followsLimit }),
        enabled: Boolean(userId),
        placeholderData: (prev) => prev,
    });
}

export function useFollowing(userId, followsPage = 1, followsLimit = 10) {
    return useQuery({
        queryKey: queryKeys.users.following(userId, followsPage, followsLimit),
        queryFn: () => getFollowing(userId, { followsPage, followsLimit }),
        enabled: Boolean(userId),
        placeholderData: (prev) => prev,
    });
}

export function useIsFollowing(targetUserId) {
    const { user } = useAuth();
    const currentUserId = user?._id;
    const canCheck = Boolean(
        currentUserId && targetUserId && String(currentUserId) !== String(targetUserId)
    );

    return useQuery({
        queryKey: queryKeys.users.isFollowing(currentUserId, targetUserId),
        queryFn: () => checkIsFollowing(currentUserId, targetUserId),
        enabled: canCheck,
    });
}

export function useToggleFollow(targetUserId) {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const currentUserId = user?._id;

    return useMutation({
        mutationFn: () => toggleFollow(targetUserId),
        onSuccess: (data) => {
            if (currentUserId && targetUserId) {
                queryClient.setQueryData(
                    queryKeys.users.isFollowing(currentUserId, targetUserId),
                    Boolean(data?.isFollowing)
                );
            }
            queryClient.invalidateQueries({
                queryKey: queryKeys.users.profile(targetUserId),
            });
            queryClient.invalidateQueries({
                queryKey: ["users", targetUserId, "followers"],
            });
            if (currentUserId) {
                queryClient.invalidateQueries({
                    queryKey: queryKeys.users.profile(currentUserId),
                });
                queryClient.invalidateQueries({
                    queryKey: ["users", currentUserId, "following"],
                });
            }
        },
    });
}

export function useUpdateProfile() {
    const queryClient = useQueryClient();
    const { setUser } = useAuth();

    return useMutation({
        mutationFn: updateProfile,
        onSuccess: (updatedUser) => {
            if (updatedUser) {
                setUser(updatedUser);
                queryClient.invalidateQueries({
                    queryKey: queryKeys.users.profile(updatedUser._id),
                });
            }
        },
    });
}

export function useChangePassword() {
    return useMutation({
        mutationFn: changePassword,
    });
}

export function useDeleteAccount() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteAccount,
        onSuccess: () => {
            queryClient.setQueryData(queryKeys.auth.me, null);
            queryClient.removeQueries({
                predicate: (query) => query.queryKey[0] !== "auth",
            });
        },
    });
}
