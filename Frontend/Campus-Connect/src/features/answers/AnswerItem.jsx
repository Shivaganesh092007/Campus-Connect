import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";
import { getProfileRoute } from "../../constants/routes";
import { formatRelativeTime } from "../../lib/utils";
import useAuth from "../../hooks/useAuth";
import Avatar from "../../components/ui/Avatar";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import UpvoteButton from "../questions/UpvoteButton";
import AnswerForm from "./AnswerForm";

function AnswerItem({
    answer,
    onUpdate,
    onDelete,
    onToggleUpvote,
    isUpdating = false,
    isDeleting = false,
    updateError = "",
}) {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);

    const author = answer.answeredBy;
    const isOwner = Boolean(
        user?._id && author?._id && String(author._id) === String(user._id)
    );

    const handleUpdate = async (data) => {
        try {
            await onUpdate(answer._id, data);
            setIsEditing(false);
            return true;
        } catch {
            return false;
        }
    };

    const handleDelete = async () => {
        try {
            await onDelete(answer._id);
            setConfirmOpen(false);
        } catch {
            // Leave dialog open if delete failed
        }
    };

    return (
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-6">
                {/* Left Vote Rail */}
                <div className="w-16 shrink-0 flex flex-col items-center pt-0.5">
                    <UpvoteButton
                        upvotes={answer.upvotes}
                        onToggle={() => onToggleUpvote(answer._id)}
                        className="w-full justify-center py-2"
                    />
                </div>

                {/* Right Answer Body */}
                <div className="flex-1 min-w-0 space-y-5">
                    {isEditing ? (
                        <AnswerForm
                            initialValue={answer.text}
                            onSubmit={handleUpdate}
                            onCancel={() => setIsEditing(false)}
                            isSubmitting={isUpdating}
                            apiError={updateError}
                            submitLabel="Save Changes"
                        />
                    ) : (
                        <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-800">
                            {answer.text}
                        </p>
                    )}

                    <div className="flex items-end justify-between gap-4 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                            {isOwner && !isEditing && (
                                <>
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
                                </>
                            )}
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 min-w-[190px]">
                            <p className="text-[11px] text-slate-500 mb-1">
                                answered {formatRelativeTime(answer.createdAt)}
                            </p>
                            <Link
                                to={author?._id ? getProfileRoute(author._id) : "#"}
                                className="flex items-center gap-2 group"
                            >
                                <Avatar
                                    src={author?.avatarImage}
                                    name={author?.fullName}
                                    size="sm"
                                    className="h-7 w-7 text-[11px]"
                                />
                                <div className="leading-tight">
                                    <p className="text-xs font-semibold text-slate-800 group-hover:underline">
                                        {author?.fullName || "Student"}
                                    </p>
                                    {author?.username && (
                                        <p className="text-[11px] text-slate-500">
                                            @{author.username}
                                        </p>
                                    )}
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmDialog
                isOpen={confirmOpen}
                title="Delete answer?"
                message="This will permanently remove your answer from this question."
                isLoading={isDeleting}
                onConfirm={handleDelete}
                onCancel={() => setConfirmOpen(false)}
            />
        </article>
    );
}

export default AnswerItem;