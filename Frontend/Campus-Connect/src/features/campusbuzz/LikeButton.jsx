import { Heart } from "lucide-react";
import { cn } from "../../lib/utils";
import useAuth from "../../hooks/useAuth";

function LikeButton({ likes = [], onToggle, disabled = false, className = "" }) {
    const { user } = useAuth();
    const userId = user?._id;
    const isLiked = Boolean(userId && likes.includes(userId));

    return (
        <button
            type="button"
            onClick={() => !disabled && onToggle && onToggle()}
            disabled={disabled}
            aria-pressed={isLiked}
            className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed",
                isLiked
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                className
            )}
        >
            <Heart className={cn("h-4 w-4", isLiked && "fill-rose-500 text-rose-500")} />
            <span>{likes.length}</span>
        </button>
    );
}

export default LikeButton;
