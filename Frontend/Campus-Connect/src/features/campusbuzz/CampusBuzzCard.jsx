import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { getProfileRoute } from "../../constants/routes";
import { formatRelativeTime } from "../../lib/utils";
import useAuth from "../../hooks/useAuth";
import Avatar from "../../components/ui/Avatar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import CampusBuzzComposer from "./CampusBuzzComposer";
import LikeButton from "./LikeButton";

function CampusBuzzCard({
    post,
    onUpdate,
    onDelete,
    onToggleLike,
    isUpdating = false,
    isDeleting = false,
    updateError = "",
}) {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const author = post.postedBy;
    const isOwner = Boolean(
        user?._id && author?._id && String(author._id) === String(user._id)
    );

    const handleUpdate = async (data) => {
        try {
            await onUpdate(post._id, data);
            setIsEditing(false);
            return true;
        } catch {
            return false;
        }
    };

    const handleDelete = async () => {
        try {
            await onDelete(post._id);
            setConfirmOpen(false);
        } catch {
            // Leave dialog open if delete failed
        }
    };

    return (
        <article className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs hover:border-slate-300/90 transition-colors">
            <div className="flex items-start justify-between gap-4">
                <Link
                    to={author?._id ? getProfileRoute(author._id) : "#"}
                    className="flex items-center gap-3 group"
                >
                    <Avatar
                        src={author?.avatarImage}
                        name={author?.fullName}
                        size="md"
                    />
                    <div className="leading-tight">
                        <p className="text-sm font-semibold text-slate-900 group-hover:underline">
                            {author?.fullName || "Student"}
                        </p>
                        <p className="text-xs text-slate-500">
                            {author?.username ? `@${author.username} · ` : ""}
                            {formatRelativeTime(post.createdAt)}
                        </p>
                    </div>
                </Link>

                {isOwner && !isEditing && (
                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                        >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setConfirmOpen(true)}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-4">
                {isEditing ? (
                    <CampusBuzzComposer
                        initialValue={post.text}
                        onSubmit={handleUpdate}
                        onCancel={() => setIsEditing(false)}
                        isSubmitting={isUpdating}
                        apiError={updateError}
                        submitLabel="Save Changes"
                    />
                ) : (
                    <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-800">
                        {post.text}
                    </p>
                )}
            </div>

            {!isEditing && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <LikeButton
                        likes={post.likes}
                        onToggle={() => onToggleLike(post._id)}
                    />
                </div>
            )}

            <ConfirmDialog
                isOpen={confirmOpen}
                title="Delete post?"
                message="This will permanently remove your post from Campus Buzz."
                isLoading={isDeleting}
                onConfirm={handleDelete}
                onCancel={() => setConfirmOpen(false)}
            />
        </article>
    );
}

export default CampusBuzzCard;
