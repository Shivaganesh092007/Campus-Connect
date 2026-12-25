import { UserCheck, UserPlus } from "lucide-react";
import Button from "../../components/ui/Button";
import { useIsFollowing, useToggleFollow } from "./useProfile";

function FollowButton({ targetUserId }) {
    const { data: isFollowing = false, isLoading } = useIsFollowing(targetUserId);
    const toggleMutation = useToggleFollow(targetUserId);

    const disabled = isLoading || toggleMutation.isPending;

    return (
        <Button
            onClick={() => toggleMutation.mutate()}
            disabled={disabled}
            bgColor={
                isFollowing
                    ? "bg-slate-100 hover:bg-red-50"
                    : "bg-indigo-600 hover:bg-indigo-700"
            }
            textColor={
                isFollowing
                    ? "text-slate-800 hover:text-red-600"
                    : "text-white"
            }
            className={
                isFollowing ? "border border-slate-200 hover:border-red-200" : ""
            }
        >
            {isFollowing ? (
                <>
                    <UserCheck className="h-4 w-4" />
                    <span>{toggleMutation.isPending ? "Updating..." : "Following"}</span>
                </>
            ) : (
                <>
                    <UserPlus className="h-4 w-4" />
                    <span>{toggleMutation.isPending ? "Updating..." : "Follow"}</span>
                </>
            )}
        </Button>
    );
}

export default FollowButton;
