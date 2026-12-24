import { useCallback } from "react";
import { Loader2 } from "lucide-react";
import useInfiniteScroll from "../hooks/useInfiniteScroll";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Spinner from "../components/common/Spinner";
import CampusBuzzCard from "../features/campusbuzz/CampusBuzzCard";
import CampusBuzzComposer from "../features/campusbuzz/CampusBuzzComposer";
import {
    useCampusBuzzFeed,
    useCreatePost,
    useDeletePost,
    useToggleLike,
    useUpdatePost,
} from "../features/campusbuzz/useCampusBuzz";

function CampusBuzzPage() {
    const {
        data,
        isLoading,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useCampusBuzzFeed(10);

    const createMutation = useCreatePost();
    const updateMutation = useUpdatePost();
    const deleteMutation = useDeletePost();
    const likeMutation = useToggleLike();

    const handleLoadMore = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

    const sentinelRef = useInfiniteScroll({
        onLoadMore: handleLoadMore,
        hasMore: Boolean(hasNextPage),
        isLoading: isFetchingNextPage,
    });

    const posts = data?.pages?.flatMap((page) => page?.data || []) || [];
    const total = data?.pages?.[0]?.total ?? 0;

    const handleCreatePost = async (payload) => {
        try {
            await createMutation.mutateAsync(payload);
            return true;
        } catch {
            return false;
        }
    };

    const handleUpdatePost = async (id, payload) => {
        await updateMutation.mutateAsync({ id, data: payload });
    };

    const handleDeletePost = async (id) => {
        await deleteMutation.mutateAsync(id);
    };

    return (
        <div className="mx-auto w-full max-w-4xl px-6 lg:px-8 py-8 space-y-6">
            <div className="border-b border-slate-200 pb-5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    Campus Buzz
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Quick updates, campus thoughts, and announcements ({total}{" "}
                    {total === 1 ? "post" : "posts"}).
                </p>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
                <h2 className="text-sm font-semibold text-slate-800">
                    Post to Campus Buzz
                </h2>
                <CampusBuzzComposer
                    onSubmit={handleCreatePost}
                    isSubmitting={createMutation.isPending}
                    apiError={createMutation.error?.message || ""}
                />
            </section>

            {isLoading ? (
                <Spinner fullScreen label="Loading campus buzz..." />
            ) : isError ? (
                <ErrorMessage
                    message={error?.message || "Could not load Campus Buzz feed."}
                />
            ) : posts.length === 0 ? (
                <EmptyState
                    title="No buzz yet"
                    description="Be the first to share what's happening around campus."
                />
            ) : (
                <div className="space-y-4">
                    {posts.map((post) => (
                        <CampusBuzzCard
                            key={post._id}
                            post={post}
                            onUpdate={handleUpdatePost}
                            onDelete={handleDeletePost}
                            onToggleLike={(postId) => likeMutation.mutate(postId)}
                            isUpdating={
                                updateMutation.isPending &&
                                updateMutation.variables?.id === post._id
                            }
                            isDeleting={
                                deleteMutation.isPending &&
                                deleteMutation.variables === post._id
                            }
                            updateError={
                                updateMutation.variables?.id === post._id
                                    ? updateMutation.error?.message || ""
                                    : ""
                            }
                        />
                    ))}

                    <div ref={sentinelRef} className="py-4 flex justify-center">
                        {isFetchingNextPage ? (
                            <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                                <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                                <span>Loading more posts...</span>
                            </div>
                        ) : hasNextPage ? (
                            <button
                                type="button"
                                onClick={handleLoadMore}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Load more posts
                            </button>
                        ) : (
                            <p className="text-xs text-slate-400">
                                You&apos;ve reached the end of Campus Buzz.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default CampusBuzzPage;
