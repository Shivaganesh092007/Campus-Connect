import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, UserCheck, Users } from "lucide-react";
import {
    getFollowersRoute,
    getFollowingRoute,
    getProfileRoute,
} from "../constants/routes";
import { cn } from "../lib/utils";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Pagination from "../components/common/Pagination";
import Spinner from "../components/common/Spinner";
import UserListItem from "../features/profile/UserListItem";
import {
    useFollowers,
    useFollowing,
    useUserProfile,
} from "../features/profile/useProfile";

const FOLLOWS_LIMIT = 10;

function FollowListPage({ type = "followers" }) {
    const { id } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const followsPage = Math.max(1, Number(searchParams.get("followsPage")) || 1);

    const { data: profileData } = useUserProfile(id);
    const followersQuery = useFollowers(
        type === "followers" ? id : "",
        followsPage,
        FOLLOWS_LIMIT
    );
    const followingQuery = useFollowing(
        type === "following" ? id : "",
        followsPage,
        FOLLOWS_LIMIT
    );

    const activeQuery = type === "followers" ? followersQuery : followingQuery;
    const rawItems = activeQuery.data?.data || [];
    const total = activeQuery.data?.total ?? 0;
    const currentPage = activeQuery.data?.currentPage || followsPage;
    const totalPages = activeQuery.data?.totalPages || 1;

    const users = rawItems
        .map((item) => (type === "followers" ? item.follower : item.following))
        .filter(Boolean);

    const handlePageChange = (nextPage) => {
        const nextParams = new URLSearchParams(searchParams);
        if (nextPage > 1) {
            nextParams.set("followsPage", String(nextPage));
        } else {
            nextParams.delete("followsPage");
        }
        setSearchParams(nextParams);
    };

    return (
        <div className="mx-auto w-full max-w-3xl px-6 lg:px-8 py-8 space-y-6">
            <Link
                to={getProfileRoute(id)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
                <ArrowLeft className="h-4 w-4" />
                <span>
                    Back to {profileData?.user?.fullName || "profile"}
                </span>
            </Link>

            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 pt-4 bg-slate-50/60">
                    <div className="flex items-center gap-2">
                        <Link
                            to={getFollowersRoute(id)}
                            className={cn(
                                "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                                type === "followers"
                                    ? "border-indigo-600 text-indigo-700 bg-white rounded-t-lg"
                                    : "border-transparent text-slate-600 hover:text-slate-900"
                            )}
                        >
                            <Users className="h-4 w-4" />
                            <span>Followers</span>
                        </Link>
                        <Link
                            to={getFollowingRoute(id)}
                            className={cn(
                                "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors",
                                type === "following"
                                    ? "border-indigo-600 text-indigo-700 bg-white rounded-t-lg"
                                    : "border-transparent text-slate-600 hover:text-slate-900"
                            )}
                        >
                            <UserCheck className="h-4 w-4" />
                            <span>Following</span>
                        </Link>
                    </div>

                    <span className="text-xs font-medium text-slate-500 pb-2">
                        {total} {total === 1 ? "user" : "users"}
                    </span>
                </div>

                <div className="p-4">
                    {activeQuery.isLoading ? (
                        <Spinner label={`Loading ${type}...`} />
                    ) : activeQuery.isError ? (
                        <ErrorMessage
                            message={
                                activeQuery.error?.message ||
                                `Could not load ${type} list.`
                            }
                        />
                    ) : users.length === 0 ? (
                        <EmptyState
                            title={
                                type === "followers"
                                    ? "No followers yet"
                                    : "Not following anyone yet"
                            }
                            description={
                                type === "followers"
                                    ? "When students follow this profile, they will appear here."
                                    : "When this student follows others, they will appear here."
                            }
                        />
                    ) : (
                        <div className="space-y-4">
                            <div className="divide-y divide-slate-200">
                                {users.map((listUser) => (
                                    <UserListItem
                                        key={listUser._id}
                                        user={listUser}
                                    />
                                ))}
                            </div>

                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={handlePageChange}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default FollowListPage;
