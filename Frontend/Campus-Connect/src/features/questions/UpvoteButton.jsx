import { ArrowBigUp } from "lucide-react";
import { cn } from "../../lib/utils";
import useAuth from "../../hooks/useAuth";

function UpvoteButton({ upvotes = [], onToggle, disabled = false, className = "" }) {
    const { user } = useAuth();
    const userId = user?._id;
    const isUpvoted = Boolean(userId && upvotes.includes(userId));

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled && onToggle) {
            onToggle();
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            disabled={disabled}
            aria-pressed={isUpvoted}
            className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed",
                isUpvoted
                    ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                className
            )}
        >
            <ArrowBigUp className={cn("h-4 w-4", isUpvoted && "fill-indigo-600")} />
            <span>{upvotes.length}</span>
        </button>
    );
}

export default UpvoteButton;