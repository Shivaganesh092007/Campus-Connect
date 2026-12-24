import { useEffect, useRef } from "react";

export function useInfiniteScroll({
    onLoadMore,
    hasMore = false,
    isLoading = false,
    rootMargin = "200px",
}) {
    const sentinelRef = useRef(null);

    useEffect(() => {
        const element = sentinelRef.current;
        if (!element || !hasMore || isLoading) return undefined;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    onLoadMore();
                }
            },
            { rootMargin }
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [onLoadMore, hasMore, isLoading, rootMargin]);

    return sentinelRef;
}

export default useInfiniteScroll;
